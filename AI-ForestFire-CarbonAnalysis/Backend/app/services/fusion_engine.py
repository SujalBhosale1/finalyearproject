"""
Multimodal Fire-Profile Fusion & Decision Logic Engine
Based on Section 6.3 & 6.4 of the research paper:
'AI-Based Forest Fire Detection System with Carbon Footprint Impact Analysis'
Authors: Kavita Patil, Sujal Bhosale, Gaurav Gavhane, Amar Khatal, Vedashri Giri

Novelty: Cross-source false-positive control combining visual YOLO detections
with IoT/Satellite sensor feeds (temperature, relative humidity, wind speed).
"""

from typing import Dict, Any, List


def calculate_fire_risk_index(
    temperature_c: float,
    humidity_percent: float,
    wind_speed_kmh: float
) -> Dict[str, Any]:
    """
    Computes Canadian Fire Weather Index (FWI) proxy / Environmental Fire Risk Index (0 - 100).
    Higher temperatures, lower humidity, and higher wind speeds escalate risk exponentially.
    """
    # 1. Temperature score (0 - 35 pts): peak hazard above 38C
    temp_score = min(max((temperature_c - 15.0) / (45.0 - 15.0) * 35.0, 0.0), 35.0)

    # 2. Humidity score (0 - 40 pts): hazardous under 20% relative humidity
    humidity_score = min(max((80.0 - humidity_percent) / (80.0 - 15.0) * 40.0, 0.0), 40.0)

    # 3. Wind speed score (0 - 25 pts): accelerates flame front above 25 km/h
    wind_score = min(max(wind_speed_kmh / 50.0 * 25.0, 0.0), 25.0)

    fri = round(temp_score + humidity_score + wind_score, 1)

    if fri >= 70.0:
        risk_category = "EXTREME"
        hazard_description = "Critical fire weather conditions: fast ignition & rapid spread probable."
    elif fri >= 45.0:
        risk_category = "HIGH"
        hazard_description = "High fire weather risk: dry combustible fuels present."
    elif fri >= 25.0:
        risk_category = "MODERATE"
        hazard_description = "Moderate conditions: fires may spread in dry leaf litter."
    else:
        risk_category = "LOW"
        hazard_description = "Low environmental ignition probability: high humidity / cool ambient temperature."

    return {
        "fire_risk_index": fri,
        "risk_category": risk_category,
        "hazard_description": hazard_description,
        "components": {
            "temperature_score": round(temp_score, 1),
            "humidity_score": round(humidity_score, 1),
            "wind_score": round(wind_score, 1)
        }
    }


def execute_multimodal_fusion(
    has_fire: bool,
    has_smoke: bool,
    max_confidence: float,
    detections: List[Dict[str, Any]],
    weather_info: Dict[str, Any],
    sensor_anomaly: bool = False
) -> Dict[str, Any]:
    """
    Implements the Decision Logic from Figure 1 & Section 6.4:
    Cross-checks vision detection with IoT environmental telemetry to eliminate false alarms.
    """
    temp_c = weather_info.get("temperature_c", 30.0)
    humidity = weather_info.get("humidity_percent", 25.0)
    wind_kmh = weather_info.get("wind_speed_kmh", 20.0)

    fri_result = calculate_fire_risk_index(temp_c, humidity, wind_kmh)
    fri = fri_result["fire_risk_index"]
    risk_cat = fri_result["risk_category"]

    has_visual = has_fire or has_smoke

    # Fusion Matrix (aligned with settings.CONFIDENCE_THRESHOLD = 0.25)
    if has_visual and max_confidence >= 0.75:
        # High confidence visual detection
        decision = "CONFIRMED_FIRE"
        cross_corroborated = True
        dispatch_priority = "IMMEDIATE"
        verification_status = "Corroborated: Strong Computer Vision Detection"
        reason = f"High visual confidence ({max_confidence*100:.1f}%) confirmed on optical stream."

    elif has_visual and max_confidence >= 0.25:
        if fri >= 45.0 or sensor_anomaly:
            # Moderate visual detection reinforced by severe weather or IoT anomaly
            decision = "CONFIRMED_FIRE"
            cross_corroborated = True
            dispatch_priority = "ELEVATED"
            verification_status = "Corroborated: Visual Plume Validated by IoT Fire Risk Index"
            reason = f"Optical detection ({max_confidence*100:.1f}%) corroborated by high environmental risk (FRI: {fri}/100)."
        else:
            # Vision detected weak features in non-fire weather (e.g., fog, dust, cold rain)
            decision = "LIKELY_FALSE_POSITIVE"
            cross_corroborated = False
            dispatch_priority = "STANDBY"
            verification_status = "Suppressed: Potential False Positive (Optical anomaly without environmental support)"
            reason = f"Visual detection ({max_confidence*100:.1f}%) lacks corroboration under benign weather (FRI: {fri}/100, Humidity: {humidity}%)."

    elif not has_visual and sensor_anomaly:
        # Ground sensor or satellite thermal anomaly detected without visual flame
        decision = "SENSOR_ONLY_ANOMALY"
        cross_corroborated = False
        dispatch_priority = "ROUTINE"
        verification_status = "Investigation: Sensor Thermal Spike (Dispatch UAV for Visual Scan)"
        reason = "IoT sensor readings report thermal anomaly; camera FOV clear. UAV dispatch recommended for visual confirmation."

    else:
        # No detection and normal telemetry
        decision = "ALL_CLEAR"
        cross_corroborated = True
        dispatch_priority = "NONE"
        verification_status = "Normal: Continuous Passive Monitoring"
        reason = "No visual anomalies and environmental parameters within safe thresholds."

    return {
        "decision": decision,
        "cross_corroborated": cross_corroborated,
        "dispatch_priority": dispatch_priority,
        "verification_status": verification_status,
        "fusion_reasoning": reason,
        "fire_risk_index": fri,
        "environmental_telemetry": {
            "temperature_c": temp_c,
            "humidity_percent": humidity,
            "wind_speed_kmh": wind_kmh,
            "fire_risk_index": fri,
            "risk_category": risk_cat,
            "hazard_description": fri_result["hazard_description"]
        }
    }
