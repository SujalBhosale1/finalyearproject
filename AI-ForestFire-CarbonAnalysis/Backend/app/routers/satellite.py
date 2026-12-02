import csv
import io
import json
import time
import logging
import urllib.request
import urllib.error
import importlib
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Query

from Backend.app.config import settings
from Backend.app.services.fusion_engine import calculate_fire_risk_index
from Backend.app.services.forest_geofence import (
    evaluate_coordinate_forest_only,
    load_forest_reserves,
)

carbon_calc_module = importlib.import_module("Carbon-module.carbon_calculator")
calculate_co2_emissions = carbon_calc_module.calculate_co2_emissions

logger = logging.getLogger("satellite_service")

router = APIRouter(prefix="/api/v1/satellite", tags=["Live Satellite & Spaceborne Feeds"])

# Raw NASA FIRMS CSV rows cache to prevent rate-limiting and allow instant geofence re-filtering
_RAW_CACHE: Dict[str, Any] = {
    "key": None,
    "timestamp": 0.0,
    "rows": [],
}
CACHE_TTL_SECONDS = 180  # 3 minutes cache


def _parse_and_filter_rows(
    rows: List[Dict[str, str]],
    satellite: str,
    forest_only: bool,
    zone_id: Optional[str],
    verify_osm: bool,
    limit: int,
    include_excluded: bool,
) -> Dict[str, Any]:
    forest_hotspots: List[Dict[str, Any]] = []
    excluded_hotspots: List[Dict[str, Any]] = []
    all_hotspots: List[Dict[str, Any]] = []

    osm_checks_used = 0
    max_osm_checks = 12  # Keep interactive API responses fast under rate limits

    for idx, row in enumerate(rows):
        try:
            lat = float(row["latitude"])
            lon = float(row["longitude"])
            frp = float(row.get("frp", 5.0) or 5.0)
            conf = str(row.get("confidence", "nominal"))
            fire_type = str(row.get("type", "0") or "0")
            acq_date = row.get("acq_date", datetime.now(timezone.utc).strftime("%Y-%m-%d"))
            acq_time = row.get("acq_time", "0000")
            sat_name = row.get("satellite", satellite)

            # Gate 1: Reject low-confidence sparks and FIRMS type 2 (static industrial heat)
            if forest_only and (conf.lower() in ("l", "low") or fire_type not in ("0", "")):
                geofence = {
                    "is_forest_only": False,
                    "zone_status": "EXCLUDED_LOW_CONFIDENCE_OR_STATIC",
                    "forest_reserve_id": None,
                    "forest_reserve_name": None,
                    "biome_key": None,
                    "exclusion_reason": f"Rejected by FIRMS quality gate (confidence={conf}, type={fire_type}).",
                    "osm_verified": False,
                }
            else:
                do_osm = verify_osm and osm_checks_used < max_osm_checks
                geofence = evaluate_coordinate_forest_only(
                    lat=lat,
                    lon=lon,
                    selected_zone_id=zone_id,
                    verify_osm=do_osm,
                )
                if geofence.get("osm_verified"):
                    osm_checks_used += 1

            biome_key = geofence.get("biome_key") or "tropical_dry_forest"
            estimated_burned_area_ha = max(0.5, round(frp * 0.22, 2))
            carbon_res = calculate_co2_emissions(
                burned_area_ha=estimated_burned_area_ha,
                forest_type=biome_key,
            )

            severity = (
                "Critical" if carbon_res["co2_emissions_tonnes"] >= 500
                else ("High" if carbon_res["co2_emissions_tonnes"] >= 50 else "Medium")
            )
            formatted_time = f"{acq_time[:2]}:{acq_time[2:]} UTC" if len(acq_time) >= 4 else acq_time

            item = {
                "id": f"NASA_{sat_name}_{acq_date}_{acq_time}_{idx}",
                "latitude": lat,
                "longitude": lon,
                "satellite": sat_name,
                "sensor": "VIIRS (375m)" if "VIIRS" in satellite else "MODIS (1km)",
                "fire_radiative_power_mw": frp,
                "confidence": conf,
                "acquisition_date": acq_date,
                "acquisition_time": formatted_time,
                "estimated_burned_area_ha": estimated_burned_area_ha,
                "co2_emissions_tonnes": carbon_res["co2_emissions_tonnes"],
                "co2_min_tonnes": carbon_res["co2_min_tonnes"],
                "co2_max_tonnes": carbon_res["co2_max_tonnes"],
                "biome_used": carbon_res["forest_type_name"],
                "severity": severity,
                "cars_equivalent": carbon_res["equivalencies"]["passenger_cars_driven_one_year"],
                "recommended_action": carbon_res["recommended_action"],
                "is_forest_only": geofence["is_forest_only"],
                "zone_status": geofence["zone_status"],
                "forest_reserve_id": geofence["forest_reserve_id"],
                "forest_reserve_name": geofence["forest_reserve_name"],
                "exclusion_reason": geofence["exclusion_reason"],
            }

            all_hotspots.append(item)
            if geofence["is_forest_only"]:
                forest_hotspots.append(item)
            else:
                excluded_hotspots.append(item)
        except Exception:
            continue

    forest_hotspots.sort(key=lambda h: h["fire_radiative_power_mw"], reverse=True)
    all_hotspots.sort(key=lambda h: h["fire_radiative_power_mw"], reverse=True)
    excluded_hotspots.sort(key=lambda h: h["fire_radiative_power_mw"], reverse=True)

    selected_list = forest_hotspots[:limit] if forest_only else all_hotspots[:limit]
    response_payload: Dict[str, Any] = {
        "status": "success",
        "source": "NASA FIRMS Spaceborne Active Fire Network",
        "satellite_instrument": satellite,
        "forest_only_filter": forest_only,
        "selected_zone_id": zone_id or "all",
        "total_detected": len(all_hotspots),
        "forest_only_count": len(forest_hotspots),
        "excluded_count": len(excluded_hotspots),
        "returned_count": len(selected_list),
        "hotspots": selected_list,
    }
    if include_excluded:
        response_payload["excluded_hotspots"] = excluded_hotspots[:40]
    return response_payload


@router.get("/forest-zones", response_model=dict)
async def get_forest_zones():
    """Returns protected forest & biosphere polygons used for Forest-Only VIIRS geofencing."""
    return load_forest_reserves()


@router.get("/verify-location", response_model=dict)
async def verify_coordinate_forest_status(
    latitude: float = Query(..., description="Target Latitude"),
    longitude: float = Query(..., description="Target Longitude"),
    zone_id: Optional[str] = Query(None, description="Optional forest reserve ID filter"),
):
    """Runs the 4-Gate Forest-Only + Live OSM Habitation verification on a coordinate."""
    result = evaluate_coordinate_forest_only(
        lat=latitude,
        lon=longitude,
        selected_zone_id=zone_id,
        verify_osm=True,
    )
    return {
        "status": "success",
        "latitude": latitude,
        "longitude": longitude,
        **result,
    }


@router.get("/live-hotspots", response_model=dict)
async def get_live_nasa_hotspots(
    satellite: str = Query("VIIRS_NOAA20_NRT", description="Satellite sensor: VIIRS_NOAA20_NRT, VIIRS_NOAA21_NRT, MODIS_NRT"),
    bbox: str = Query("68,8,97,37", description="Bounding box min_lon,min_lat,max_lon,max_lat (Default: South Asia/India)"),
    days: int = Query(2, ge=1, le=5, description="Number of days lookback (1 to 5)"),
    limit: int = Query(75, ge=5, le=300, description="Maximum hotspots to return"),
    forest_only: bool = Query(True, description="Only return hotspots strictly inside forest reserves and away from houses/farms"),
    include_excluded: bool = Query(False, description="Include excluded urban/agricultural hotspots with exclusion reasons"),
    zone_id: Optional[str] = Query(None, description="Restrict to a specific forest reserve ID"),
    verify_osm: bool = Query(False, description="Perform live OSM reverse-geocode human-settlement check on top candidates"),
):
    """
    Fetches real-time spaceborne wildfire & thermal anomaly detections from NASA FIRMS,
    applies the Forest-Only & Anti-Human-Habitation geofence, and computes Equation (1) CO2.
    """
    global _RAW_CACHE
    now = time.time()
    cache_key = f"{satellite}_{bbox}_{days}"

    if _RAW_CACHE.get("key") == cache_key and (now - _RAW_CACHE.get("timestamp", 0.0) < CACHE_TTL_SECONDS):
        res = _parse_and_filter_rows(
            _RAW_CACHE.get("rows", []),
            satellite=satellite,
            forest_only=forest_only,
            zone_id=zone_id,
            verify_osm=verify_osm,
            limit=limit,
            include_excluded=include_excluded,
        )
        res["source"] = "NASA FIRMS (Cached)"
        return res

    map_key = settings.NASA_MAP_KEY
    url = f"https://firms.modaps.eosdis.nasa.gov/api/area/csv/{map_key}/{satellite}/{bbox}/{days}"
    logger.info(f"Querying NASA FIRMS live feed: {url}")

    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (ForestFireMonitoringSystem)"})
        with urllib.request.urlopen(req, timeout=12) as response:
            csv_content = response.read().decode("utf-8")
        rows = list(csv.DictReader(io.StringIO(csv_content)))
        _RAW_CACHE["key"] = cache_key
        _RAW_CACHE["timestamp"] = now
        _RAW_CACHE["rows"] = rows
    except Exception as e:
        logger.error(f"NASA FIRMS API request failed: {e}")
        if _RAW_CACHE.get("rows"):
            res = _parse_and_filter_rows(
                _RAW_CACHE["rows"],
                satellite=satellite,
                forest_only=forest_only,
                zone_id=zone_id,
                verify_osm=verify_osm,
                limit=limit,
                include_excluded=include_excluded,
            )
            res["status"] = "warning"
            res["message"] = f"NASA API temporarily unavailable ({e}), returning previous cache"
            return res
        raise HTTPException(status_code=502, detail=f"NASA FIRMS Satellite feed unreachable: {e}")

    return _parse_and_filter_rows(
        rows,
        satellite=satellite,
        forest_only=forest_only,
        zone_id=zone_id,
        verify_osm=verify_osm,
        limit=limit,
        include_excluded=include_excluded,
    )


@router.get("/live-weather", response_model=dict)
async def get_live_ground_weather(
    latitude: float = Query(11.6664, description="Target Latitude"),
    longitude: float = Query(76.6291, description="Target Longitude"),
):
    """
    Fetches real-time ambient ground weather directly from Open-Meteo satellite/ground observation grid.
    Computes Canadian Fire Weather Index / Fire Risk Index (FRI 0-100) dynamically.
    """
    url = (
        f"https://api.open-meteo.com/v1/forecast?latitude={latitude}&longitude={longitude}"
        "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m"
    )

    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (ForestFireMonitoringSystem)"})
        with urllib.request.urlopen(req, timeout=8) as res:
            data = json.loads(res.read().decode("utf-8"))
            current = data.get("current", {})
            temp = float(current.get("temperature_2m", 28.0))
            humidity = float(current.get("relative_humidity_2m", 40.0))
            wind = float(current.get("wind_speed_10m", 15.0))
            wind_deg = current.get("wind_direction_10m", 0)
    except Exception as e:
        logger.warning(f"Live Open-Meteo call failed: {e}. Falling back to default telemetry.")
        temp, humidity, wind, wind_deg = 32.5, 24.0, 20.0, 90

    fri_result = calculate_fire_risk_index(
        temperature_c=temp,
        humidity_percent=humidity,
        wind_speed_kmh=wind,
    )

    return {
        "status": "success",
        "source": "Open-Meteo Global Sensor Observation Grid",
        "latitude": latitude,
        "longitude": longitude,
        "telemetry": {
            "temperature_c": temp,
            "relative_humidity_percent": humidity,
            "wind_speed_kmh": wind,
            "wind_direction_degrees": wind_deg,
        },
        "fire_risk_index": fri_result["fire_risk_index"],
        "risk_category": fri_result["risk_category"],
        "hazard_description": fri_result["hazard_description"],
    }
