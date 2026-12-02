"""
Forest-Only Geospatial Geofencing & Human-Habitation Exclusion Service
======================================================================
Implements a multi-gate spatial decision filter so spaceborne NASA FIRMS VIIRS
detections are accepted ONLY inside forest reserves and excluded when located
in urban settlements, living human residential areas, or agricultural plains.
"""

import json
import math
import os
import logging
import urllib.request
import urllib.parse
from typing import Dict, Any, List, Optional, Tuple

logger = logging.getLogger("forest_geofence")

DATA_PATH = os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
    "data",
    "forest_reserves.geojson",
)

# Major Indian cities & densely populated urban metros (lat, lon, exclusion_radius_km, name)
URBAN_EXCLUSION_ZONES: List[Tuple[float, float, float, str]] = [
    (28.6139, 77.2090, 35.0, "Delhi NCR Metro"),
    (19.0760, 72.8777, 30.0, "Mumbai Metro"),
    (18.5204, 73.8567, 22.0, "Pune Urban Area"),
    (12.9716, 77.5946, 25.0, "Bengaluru Urban Area"),
    (17.3850, 78.4867, 25.0, "Hyderabad Metro"),
    (13.0827, 80.2707, 22.0, "Chennai Metro"),
    (22.5726, 88.3639, 25.0, "Kolkata Metro"),
    (23.0225, 72.5714, 20.0, "Ahmedabad Metro"),
    (21.1702, 72.8311, 16.0, "Surat Urban Area"),
    (26.9124, 75.7873, 18.0, "Jaipur Urban Area"),
    (26.8467, 80.9462, 18.0, "Lucknow Urban Area"),
    (21.1458, 79.0882, 16.0, "Nagpur Urban Area"),
    (23.2599, 77.4126, 16.0, "Bhopal Urban Area"),
    (22.7196, 75.8577, 15.0, "Indore Urban Area"),
    (20.2961, 85.8245, 14.0, "Bhubaneswar Urban Area"),
    (25.5941, 85.1376, 16.0, "Patna Urban Area"),
    (30.7333, 76.7794, 15.0, "Chandigarh Tri-City"),
    (30.9010, 75.8573, 15.0, "Ludhiana Industrial City"),
    (31.6340, 74.8723, 15.0, "Amritsar Urban Area"),
    (26.1445, 91.7362, 15.0, "Guwahati Urban Area"),
    (30.3165, 78.0322, 12.0, "Dehradun Urban Area"),
    (12.2958, 76.6394, 12.0, "Mysuru Urban Area"),
]

# Cache for Nominatim OSM human-settlement spot verification keyed by rounded 0.01 deg grid
_OSM_POINT_CACHE: Dict[str, Dict[str, Any]] = {}
_RESERVES_CACHE: Optional[Dict[str, Any]] = None


def load_forest_reserves() -> Dict[str, Any]:
    """Loads GeoJSON polygons of protected forest & biosphere zones."""
    global _RESERVES_CACHE
    if _RESERVES_CACHE is not None:
        return _RESERVES_CACHE

    if not os.path.exists(DATA_PATH):
        logger.warning(f"Forest reserves GeoJSON not found at {DATA_PATH}")
        _RESERVES_CACHE = {"type": "FeatureCollection", "features": []}
        return _RESERVES_CACHE

    with open(DATA_PATH, "r", encoding="utf-8") as f:
        _RESERVES_CACHE = json.load(f)
    return _RESERVES_CACHE


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Computes great-circle distance in kilometers between two WGS84 points."""
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2.0) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2.0) ** 2
    return 2.0 * r * math.asin(min(1.0, math.sqrt(a)))


def point_in_ring(lon: float, lat: float, ring: List[List[float]]) -> bool:
    """Pure-Python ray-casting point-in-polygon check for GeoJSON [lon, lat] rings."""
    inside = False
    n = len(ring)
    if n < 3:
        return False
    j = n - 1
    for i in range(n):
        xi, yi = ring[i][0], ring[i][1]
        xj, yj = ring[j][0], ring[j][1]
        intersects = ((yi > lat) != (yj > lat)) and (
            lon < (xj - xi) * (lat - yi) / ((yj - yi) if (yj - yi) != 0 else 1e-12) + xi
        )
        if intersects:
            inside = not inside
        j = i
    return inside


def find_matching_reserve(lat: float, lon: float) -> Optional[Dict[str, Any]]:
    """Returns properties of the first forest reserve polygon containing (lat, lon), or None."""
    fc = load_forest_reserves()
    for feature in fc.get("features", []):
        geom = feature.get("geometry", {})
        coords = geom.get("coordinates", [])
        if geom.get("type") == "Polygon" and coords:
            if point_in_ring(lon, lat, coords[0]):
                return feature.get("properties", {})
        elif geom.get("type") == "MultiPolygon":
            for poly in coords:
                if poly and point_in_ring(lon, lat, poly[0]):
                    return feature.get("properties", {})
    return None


def check_urban_or_agricultural_zone(lat: float, lon: float) -> Optional[Tuple[str, str]]:
    """
    Fast deterministic check against known human cities/metros and intensive
    agricultural stubble-burning plains. Returns (status_code, reason) or None.
    """
    for c_lat, c_lon, rad_km, name in URBAN_EXCLUSION_ZONES:
        dist = haversine_km(lat, lon, c_lat, c_lon)
        if dist <= rad_km:
            return (
                "EXCLUDED_HUMAN_HABITATION",
                f"Within {dist:.1f} km of urban settlement ({name}; <={rad_km:.0f} km human buffer).",
            )

    # Intensive Punjab/Haryana agricultural plain (outside Himalayan/Shivalik foothills)
    if 29.4 <= lat <= 31.8 and 74.0 <= lon <= 76.6:
        return (
            "EXCLUDED_AGRICULTURAL_PLAINS",
            "Located in Punjab/Haryana agricultural plain (non-forest crop-residue zone).",
        )
    return None


def verify_human_habitation_osm(lat: float, lon: float) -> Dict[str, Any]:
    """
    Performs cached OpenStreetMap Nominatim reverse-geocode check to detect
    cities, towns, suburbs, residential zones, or buildings at (lat, lon).
    """
    cache_key = f"{round(lat, 2)}_{round(lon, 2)}"
    if cache_key in _OSM_POINT_CACHE:
        return _OSM_POINT_CACHE[cache_key]

    result = {
        "checked": False,
        "has_human_settlement": False,
        "is_osm_forest": False,
        "label": "Unverified",
        "category": "",
        "type": "",
    }
    try:
        url = f"https://nominatim.openstreetmap.org/reverse?lat={lat:.5f}&lon={lon:.5f}&format=jsonv2&zoom=16"
        req = urllib.request.Request(url, headers={"User-Agent": "AI-ForestFire-CarbonAnalysis/1.0"})
        with urllib.request.urlopen(req, timeout=4) as resp:
            data = json.loads(resp.read().decode("utf-8"))

        category = str(data.get("category", "")).lower()
        place_type = str(data.get("type", "")).lower()
        address = data.get("address", {}) or {}

        urban_keys = [k for k in ("city", "town", "suburb", "neighbourhood", "residential", "industrial", "commercial") if address.get(k)]
        building_hit = category == "building" or place_type in (
            "house", "residential", "apartments", "city", "town", "suburb", "village", "industrial", "commercial", "farmland"
        )
        forest_hit = (
            place_type in ("forest", "wood", "national_park", "nature_reserve", "protected_area")
            or bool(address.get("forest"))
        )

        has_human = bool(urban_keys) or building_hit
        result = {
            "checked": True,
            "has_human_settlement": has_human,
            "is_osm_forest": forest_hit and not has_human,
            "label": ", ".join(f"{k}={address[k]}" for k in urban_keys[:3]) or place_type or "remote_terrain",
            "category": category,
            "type": place_type,
        }
    except Exception as exc:
        logger.debug(f"OSM verification skipped for ({lat}, {lon}): {exc}")

    _OSM_POINT_CACHE[cache_key] = result
    return result


def evaluate_coordinate_forest_only(
    lat: float,
    lon: float,
    selected_zone_id: Optional[str] = None,
    verify_osm: bool = False,
) -> Dict[str, Any]:
    """
    4-Gate Forest-Only Geofence Decision Filter:
      1. Reject hotspots inside known Urban Metros / Human Settlements or Cropland Plains.
      2. Optional OSM Nominatim reverse-geocode check for residential houses/buildings.
      3. Check Point-in-Polygon against Forest Reserves GeoJSON (or optional OSM forest tag).
      4. Enforce selected_zone_id if the operator filtered to a specific forest reserve.
    """
    # Gate 1: Fast deterministic Urban / Agricultural exclusion
    exclusion = check_urban_or_agricultural_zone(lat, lon)
    if exclusion:
        code, reason = exclusion
        return {
            "is_forest_only": False,
            "zone_status": code,
            "forest_reserve_id": None,
            "forest_reserve_name": None,
            "biome_key": None,
            "exclusion_reason": reason,
            "osm_verified": False,
        }

    # Gate 2: Optional real-time OSM Nominatim residential/building check
    osm_info = verify_human_habitation_osm(lat, lon) if verify_osm else {"checked": False, "has_human_settlement": False, "is_osm_forest": False, "label": ""}
    if osm_info.get("has_human_settlement"):
        return {
            "is_forest_only": False,
            "zone_status": "EXCLUDED_HUMAN_HABITATION",
            "forest_reserve_id": None,
            "forest_reserve_name": None,
            "biome_key": None,
            "exclusion_reason": f"OSM verified human settlement/houses nearby ({osm_info.get('label')}).",
            "osm_verified": True,
        }

    # Gate 3: Point-in-Polygon Forest Reserve Check
    reserve = find_matching_reserve(lat, lon)
    if reserve:
        res_id = reserve.get("id")
        if selected_zone_id and selected_zone_id != "all" and res_id != selected_zone_id:
            return {
                "is_forest_only": False,
                "zone_status": "EXCLUDED_OTHER_RESERVE",
                "forest_reserve_id": res_id,
                "forest_reserve_name": reserve.get("name"),
                "biome_key": reserve.get("biome"),
                "exclusion_reason": f"Located in {reserve.get('name')}, outside selected zone '{selected_zone_id}'.",
                "osm_verified": bool(osm_info.get("checked")),
            }
        return {
            "is_forest_only": True,
            "zone_status": "CONFIRMED_FOREST_ZONE",
            "forest_reserve_id": res_id,
            "forest_reserve_name": reserve.get("name"),
            "biome_key": reserve.get("biome", "tropical_dry_forest"),
            "exclusion_reason": None,
            "osm_verified": bool(osm_info.get("checked")),
        }

    # If live OSM spot-check specifically tagged terrain as forest/protected area
    if osm_info.get("is_osm_forest") and not selected_zone_id:
        return {
            "is_forest_only": True,
            "zone_status": "CONFIRMED_FOREST_ZONE",
            "forest_reserve_id": "osm_mapped_woodland",
            "forest_reserve_name": f"OSM Woodland ({osm_info.get('label')})",
            "biome_key": "tropical_dry_forest",
            "exclusion_reason": None,
            "osm_verified": True,
        }

    return {
        "is_forest_only": False,
        "zone_status": "EXCLUDED_NON_FOREST",
        "forest_reserve_id": None,
        "forest_reserve_name": None,
        "biome_key": None,
        "exclusion_reason": "Coordinates lie outside mapped forest reserves / biosphere polygons.",
        "osm_verified": bool(osm_info.get("checked")),
    }
