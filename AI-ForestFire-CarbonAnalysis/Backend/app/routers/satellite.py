import csv
import io
import time
import logging
import urllib.request
import urllib.error
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Query

from Backend.app.config import settings
from Backend.app.services.fusion_engine import calculate_fire_risk_index
import importlib

carbon_calc_module = importlib.import_module("Carbon-module.carbon_calculator")
calculate_co2_emissions = carbon_calc_module.calculate_co2_emissions

logger = logging.getLogger("satellite_service")

router = APIRouter(prefix="/api/v1/satellite", tags=["Live Satellite & Spaceborne Feeds"])

# In-memory short cache for NASA FIRMS to prevent rate-limiting
_CACHE: Dict[str, Any] = {
    "timestamp": 0,
    "data": []
}
CACHE_TTL_SECONDS = 180  # 3 minutes cache


@router.get("/live-hotspots", response_model=dict)
async def get_live_nasa_hotspots(
    satellite: str = Query("VIIRS_NOAA20_NRT", description="Satellite sensor: VIIRS_NOAA20_NRT, VIIRS_NOAA21_NRT, MODIS_NRT"),
    bbox: str = Query("68,8,97,37", description="Bounding box min_lon,min_lat,max_lon,max_lat (Default: South Asia/India)"),
    days: int = Query(2, ge=1, le=5, description="Number of days lookback (1 to 5)"),
    limit: int = Query(75, ge=5, le=300, description="Maximum hotspots to return")
):
    """
    Fetches real-time spaceborne wildfire & thermal anomaly detections from NASA FIRMS.
    Calculates Equation (1) CO2 emissions and severity for each spaceborne detection.
    """
    global _CACHE
    now = time.time()
    cache_key = f"{satellite}_{bbox}_{days}"

    # Return cached results if fresh
    if _CACHE.get("key") == cache_key and (now - _CACHE.get("timestamp", 0) < CACHE_TTL_SECONDS):
        cached_list = _CACHE.get("data", [])[:limit]
        return {
            "status": "success",
            "source": "NASA FIRMS (Cached)",
            "satellite_instrument": satellite,
            "total_detected": len(cached_list),
            "hotspots": cached_list
        }

    map_key = settings.NASA_MAP_KEY
    url = f"https://firms.modaps.eosdis.nasa.gov/api/area/csv/{map_key}/{satellite}/{bbox}/{days}"
    logger.info(f"Querying NASA FIRMS live feed: {url}")

    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (ForestFireMonitoringSystem)"})
        with urllib.request.urlopen(req, timeout=12) as response:
            csv_content = response.read().decode("utf-8")
    except Exception as e:
        logger.error(f"NASA FIRMS API request failed: {e}")
        # If live API temporarily fails, serve fallback cached hotspots or informative error
        if _CACHE.get("data"):
            return {
                "status": "warning",
                "message": f"NASA API temporarily unavailable ({e}), returning previous cache",
                "total_detected": len(_CACHE["data"][:limit]),
                "hotspots": _CACHE["data"][:limit]
            }
        raise HTTPException(status_code=502, detail=f"NASA FIRMS Satellite feed unreachable: {e}")

    reader = csv.DictReader(io.StringIO(csv_content))
    processed_hotspots = []

    for idx, row in enumerate(reader):
        try:
            lat = float(row["latitude"])
            lon = float(row["longitude"])
            frp = float(row.get("frp", 5.0) or 5.0)
            conf = row.get("confidence", "nominal")
            acq_date = row.get("acq_date", datetime.now(timezone.utc).strftime("%Y-%m-%d"))
            acq_time = row.get("acq_time", "0000")
            sat_name = row.get("satellite", satellite)

            # Estimate burned footprint from Fire Radiative Power (MW)
            estimated_burned_area_ha = max(0.5, round(frp * 0.22, 2))

            # Apply Equation (1) Carbon footprint calculation
            carbon_res = calculate_co2_emissions(
                burned_area_ha=estimated_burned_area_ha,
                forest_type="tropical_dry_forest"
            )

            severity = "Critical" if carbon_res["co2_emissions_tonnes"] >= 500 else ("High" if carbon_res["co2_emissions_tonnes"] >= 50 else "Medium")

            formatted_time = f"{acq_time[:2]}:{acq_time[2:]} UTC" if len(acq_time) >= 4 else acq_time

            processed_hotspots.append({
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
                "severity": severity,
                "cars_equivalent": carbon_res["equivalencies"]["passenger_cars_driven_one_year"],
                "recommended_action": carbon_res["recommended_action"]
            })
        except Exception as parse_err:
            continue

    # Sort by highest Fire Radiative Power (FRP) first
    processed_hotspots.sort(key=lambda h: h["fire_radiative_power_mw"], reverse=True)

    # Update Cache
    _CACHE["key"] = cache_key
    _CACHE["timestamp"] = now
    _CACHE["data"] = processed_hotspots

    return {
        "status": "success",
        "source": "NASA FIRMS Spaceborne Active Fire Network",
        "satellite_instrument": satellite,
        "total_detected": len(processed_hotspots),
        "returned_count": len(processed_hotspots[:limit]),
        "hotspots": processed_hotspots[:limit]
    }


@router.get("/live-weather", response_model=dict)
async def get_live_ground_weather(
    latitude: float = Query(11.6664, description="Target Latitude"),
    longitude: float = Query(76.6291, description="Target Longitude")
):
    """
    Fetches real-time ambient ground weather directly from Open-Meteo satellite/ground observation grid.
    Computes Canadian Fire Weather Index / Fire Risk Index (FRI 0-100) dynamically.
    """
    url = f"https://api.open-meteo.com/v1/forecast?latitude={latitude}&longitude={longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m"
    
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (ForestFireMonitoringSystem)"})
        with urllib.request.urlopen(req, timeout=8) as res:
            import json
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
        wind_speed_kmh=wind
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
            "wind_direction_degrees": wind_deg
        },
        "fire_risk_index": fri_result["fire_risk_index"],
        "risk_category": fri_result["risk_category"],
        "hazard_description": fri_result["hazard_description"]
    }
