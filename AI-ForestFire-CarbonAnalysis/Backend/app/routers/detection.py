import os
import shutil
import cv2
from typing import List, Optional
from datetime import datetime, timezone
from bson import ObjectId
from fastapi import APIRouter, File, UploadFile, Form, HTTPException, Query
import importlib

from Backend.app.config import settings
from Backend.app.services.temporal_tracker import temporal_tracker
from database.connection import get_database
from database.models import FireDetection, DetectionItem, BoundingBox
from alerts.notifier import AlertNotifier

# Dynamically import modules
predict_module = importlib.import_module("ai-model.inference.predict")
ForestFireDetector = predict_module.ForestFireDetector

gradcam_module = importlib.import_module("ai-model.inference.gradcam")
generate_gradcam_overlay = gradcam_module.generate_gradcam_overlay

fusion_module = importlib.import_module("Backend.app.services.fusion_engine")
execute_multimodal_fusion = fusion_module.execute_multimodal_fusion

carbon_calc_module = importlib.import_module("Carbon-module.carbon_calculator")
calculate_co2_emissions = carbon_calc_module.calculate_co2_emissions
estimate_burned_area_from_bbox = carbon_calc_module.estimate_burned_area_from_bbox

router = APIRouter(prefix="/api/v1/detections", tags=["Fire & Smoke Detection"])
detect_router = APIRouter(prefix="/api/v1", tags=["Fire & Smoke Detection"])

# Shared Detector instance
detector = ForestFireDetector()

UPLOAD_DIR = settings.UPLOAD_DIR
os.makedirs(UPLOAD_DIR, exist_ok=True)


def fix_mongo_id(doc: dict) -> dict:
    if not doc:
        return doc
    if "_id" in doc:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
    for key, value in list(doc.items()):
        if isinstance(value, datetime):
            doc[key] = value.isoformat()
        elif isinstance(value, dict):
            doc[key] = fix_mongo_id(value)
    return doc


async def _run_detection_pipeline(
    file: UploadFile,
    latitude: Optional[float],
    longitude: Optional[float],
    forest_type: Optional[str],
    temperature_c: Optional[float],
    humidity_percent: Optional[float],
    wind_speed_kmh: Optional[float],
    sensor_anomaly: Optional[bool],
    is_calibrated: Optional[bool],
    fov_width_m: Optional[float],
    fov_height_m: Optional[float],
    calibrated_area_ha: Optional[float],
    temporal_mode: bool = False,
    source_id: str = "default_stream",
    temporal_k: int = 3,
    temporal_n: int = 5,
    temporal_reset: bool = False,
) -> dict:
    """
    Shared 5-stage pipeline for single-frame detection and Eq. (3) temporal stream persistence.
    """
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File uploaded must be an image (JPEG/PNG).")

    if temporal_mode and temporal_reset:
        temporal_tracker.reset(source_id)

    # 1. Save uploaded file to disk
    timestamp_str = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S_%f")
    safe_name = (file.filename or "frame.jpg").replace(" ", "_")
    safe_filename = f"{timestamp_str}_{safe_name}"
    file_path = os.path.join(UPLOAD_DIR, safe_filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Read actual frame dimensions for accurate bbox normalization
    img_cv = cv2.imread(file_path)
    img_h, img_w = (img_cv.shape[0], img_cv.shape[1]) if img_cv is not None else (640, 640)

    # 2. Execute YOLO inference
    raw_detections = detector.run_inference(file_path)

    formatted_detections: List[DetectionItem] = []
    max_box_width = 0.0
    max_box_height = 0.0
    has_fire = False
    has_smoke = False
    max_confidence = 0.0

    for det in raw_detections:
        cls_name = det.get("class_name", "unknown")
        conf = det.get("confidence", 0.0)
        box = det.get("box", {})

        if cls_name == "fire":
            has_fire = True
        elif cls_name == "smoke":
            has_smoke = True

        if conf > max_confidence:
            max_confidence = conf

        # Normalized box dimensions against actual frame resolution
        norm_w = min(1.0, max(0.0, (box.get("x_max", 0) - box.get("x_min", 0)) / max(img_w, 1)))
        norm_h = min(1.0, max(0.0, (box.get("y_max", 0) - box.get("y_min", 0)) / max(img_h, 1)))
        if norm_w > max_box_width:
            max_box_width = norm_w
        if norm_h > max_box_height:
            max_box_height = norm_h

        formatted_detections.append(
            DetectionItem(
                class_name=cls_name,
                confidence=conf,
                box=BoundingBox(**box)
            )
        )

    # 3. Generate EigenCAM Saliency Overlay & Annotated Image (Section 6.2)
    annotated_path, gradcam_path = generate_gradcam_overlay(
        image_path=file_path,
        detections=raw_detections,
        output_dir=UPLOAD_DIR,
        output_filename=safe_filename,
        yolo_model=detector.model,
    )

    annotated_url = f"/uploads/annotated_{safe_filename}" if annotated_path else f"/uploads/{safe_filename}"
    gradcam_url = f"/uploads/gradcam_{safe_filename}" if gradcam_path else f"/uploads/{safe_filename}"

    # 3b. Temporal Persistence Check (Paper Eq. 3: sum z_t >= k over sliding window of n frames)
    temporal_status = None
    if temporal_mode:
        has_visual_hit = (has_fire or has_smoke) and (max_confidence >= settings.CONFIDENCE_THRESHOLD)
        temporal_status = temporal_tracker.update(
            source_id=source_id,
            has_detection=has_visual_hit,
            k=temporal_k,
            n=temporal_n,
        )

    # 4. Multimodal Sensor Fusion & Decision Logic (Section 6.3 & 6.4)
    weather_info = {
        "temperature_c": float(temperature_c or 34.2),
        "humidity_percent": float(humidity_percent or 22.0),
        "wind_speed_kmh": float(wind_speed_kmh or 26.5),
        "condition": "Dry & High Wind"
    }

    if temporal_status is not None and not temporal_status["temporal_confirmed"]:
        fusion_result = {
            "decision": "PENDING_TEMPORAL_PERSISTENCE",
            "verification_status": (
                f"Awaiting temporal persistence Eq. (3): "
                f"{temporal_status['window_hits']}/{temporal_status['required_k']} confirmed hits "
                f"in last {temporal_status['window_len']} frame(s) (tau_c={settings.CONFIDENCE_THRESHOLD})."
            ),
            "fusion_reasoning": "Single/transient frame below k-of-n temporal persistence threshold.",
            "environmental_telemetry": weather_info,
        }
    else:
        fusion_result = execute_multimodal_fusion(
            has_fire=has_fire,
            has_smoke=has_smoke,
            max_confidence=max_confidence,
            detections=raw_detections,
            weather_info=weather_info,
            sensor_anomaly=bool(sensor_anomaly)
        )

    # 5. Carbon Footprint Estimation (Equation 1) & False-Positive Suppression Enforcement (Sec 6.4)
    carbon_summary = None
    alert_summary = None
    severity = "Low"
    decision = fusion_result.get("decision", "ALL_CLEAR")

    if decision == "CONFIRMED_FIRE":
        if not is_calibrated:
            # Per IEEE Paper Fig. 3 & Sec VI-B: uncalibrated frames remain detection-only
            area_status = "detection_only"
            alert_msg = (
                f"[DETECTION_ONLY] Fire/smoke confirmed at Lat: {latitude:.4f}, Lon: {longitude:.4f}, "
                "but spatial calibration/FOV is disabled. Burned area & CO2 pending calibration."
            )
            channels = await AlertNotifier.send_system_alert(
                detection_id=safe_filename,
                severity="Medium",
                message=alert_msg,
            )
            severity = "Medium"
            alert_summary = {
                "severity": "Medium",
                "channels": channels,
                "message": alert_msg,
                "recommended_action": "Supply camera FOV / georeferenced mask for CO2 estimation",
            }
        else:
            area_status = "estimated"
            if calibrated_area_ha is not None and calibrated_area_ha > 0:
                burned_area_ha = round(float(calibrated_area_ha), 4)
            else:
                effective_w = max(max_box_width, 0.18) if (has_fire or has_smoke) else 0.05
                effective_h = max(max_box_height, 0.18) if (has_fire or has_smoke) else 0.05
                burned_area_ha = estimate_burned_area_from_bbox(
                    image_width_m=float(fov_width_m or 250.0),
                    image_height_m=float(fov_height_m or 250.0),
                    bbox_normalized_width=effective_w,
                    bbox_normalized_height=effective_h,
                )

            carbon_calc = calculate_co2_emissions(
                burned_area_ha=burned_area_ha,
                forest_type=forest_type or "tropical_dry_forest",
            )
            carbon_summary = carbon_calc
            severity = carbon_calc["severity"]

            # 6. Severity-Tiered Alerting (Section 6.4 & 6.6)
            alert_msg = (
                f"[{severity.upper()}] Hotspot verified at Lat: {latitude:.4f}, Lon: {longitude:.4f}. "
                f"Burned Area: {carbon_calc['burned_area_ha']} ha | CO2 Release: {carbon_calc['co2_emissions_tonnes']} t "
                f"({carbon_calc['co2_min_tonnes']}-{carbon_calc['co2_max_tonnes']} t). "
                f"Equivalent to {carbon_calc['equivalencies']['passenger_cars_driven_one_year']} passenger cars/yr. "
                f"Action: {carbon_calc['recommended_action']}"
            )

            channels = await AlertNotifier.send_system_alert(
                detection_id=safe_filename,
                severity=severity,
                message=alert_msg,
            )

            alert_summary = {
                "severity": severity,
                "channels": channels,
                "message": alert_msg,
                "recommended_action": carbon_calc["recommended_action"],
            }
    elif decision == "LIKELY_FALSE_POSITIVE":
        area_status = "suppressed_false_positive"
    elif decision == "PENDING_TEMPORAL_PERSISTENCE":
        area_status = "pending_temporal_persistence"
    else:
        area_status = "monitoring"

    # 7. Record Persistence (Resilient to Mongo offline state)
    db = get_database()
    detection_id_str = str(ObjectId())
    record_status = (
        "active" if decision == "CONFIRMED_FIRE"
        else ("suppressed_false_positive" if decision == "LIKELY_FALSE_POSITIVE" else (
            "pending_temporal_persistence" if decision == "PENDING_TEMPORAL_PERSISTENCE" else "cleared"
        ))
    )

    detection_record = {
        "image_url": f"/uploads/{safe_filename}",
        "annotated_image_url": annotated_url,
        "gradcam_image_url": gradcam_url,
        "detections": [d.model_dump() for d in formatted_detections],
        "timestamp": datetime.now(timezone.utc),
        "location": {"latitude": latitude, "longitude": longitude},
        "forest_type": forest_type,
        "weather_info": weather_info,
        "multimodal_fusion": fusion_result,
        "temporal_persistence": temporal_status,
        "area_status": area_status,
        "model_used": os.path.basename(detector.model_path),
        "status": record_status,
    }

    notification_persisted = False
    if db is not None and (not temporal_mode or (temporal_status and temporal_status["temporal_confirmed"])):
        try:
            result = await db["detections"].insert_one(detection_record)
            detection_id_str = str(result.inserted_id)

            if carbon_summary:
                carbon_record = {
                    "detection_id": detection_id_str,
                    "burned_area_hectares": carbon_summary["burned_area_ha"],
                    "biomass_density": carbon_summary["biomass_density_t_ha"],
                    "combustion_factor": carbon_summary["combustion_factor"],
                    "carbon_fraction": carbon_summary["carbon_fraction_cf"],
                    "co2_emissions_tonnes": carbon_summary["co2_emissions_tonnes"],
                    "severity": severity,
                    "equivalencies": carbon_summary["equivalencies"],
                    "timestamp": datetime.now(timezone.utc)
                }
                await db["carbon_estimations"].insert_one(carbon_record)

            if alert_summary:
                alert_record = {
                    "detection_id": detection_id_str,
                    "severity": severity,
                    "channels_sent": alert_summary["channels"],
                    "message": alert_summary["message"],
                    "latitude": latitude,
                    "longitude": longitude,
                    "forest_type": forest_type,
                    "timestamp": datetime.now(timezone.utc),
                    "resolved": False
                }
                alert_res = await db["alerts"].insert_one(alert_record)
                alert_summary["alert_id"] = str(alert_res.inserted_id)
                notification_persisted = True
        except Exception:
            pass

    return {
        "status": "success",
        "detection_id": detection_id_str,
        "notification_persisted": notification_persisted,
        "database_backend": "local_persistent_store" if getattr(db, "is_local_fallback", False) else ("mongodb" if db is not None else "none"),
        "filename": safe_filename,
        "model_used": os.path.basename(detector.model_path),
        "area_status": area_status,
        "latitude": latitude,
        "longitude": longitude,
        "image_url": f"/uploads/{safe_filename}",
        "annotated_image_url": annotated_url,
        "gradcam_image_url": gradcam_url,
        "detection_count": len(formatted_detections),
        "has_fire": has_fire,
        "has_smoke": has_smoke,
        "max_confidence": round(max_confidence, 4),
        "detections": [d.model_dump() for d in formatted_detections],
        "multimodal_fusion": fusion_result,
        "temporal_persistence": temporal_status,
        "carbon_footprint": carbon_summary,
        "alert": alert_summary
    }


@router.post("/upload", response_model=dict)
@detect_router.post("/detect", response_model=dict)
async def process_image_upload(
    file: UploadFile = File(...),
    latitude: Optional[float] = Form(11.6664),
    longitude: Optional[float] = Form(76.6291),
    forest_type: Optional[str] = Form("tropical_dry_forest"),
    temperature_c: Optional[float] = Form(34.2),
    humidity_percent: Optional[float] = Form(22.0),
    wind_speed_kmh: Optional[float] = Form(26.5),
    sensor_anomaly: Optional[bool] = Form(False),
    is_calibrated: Optional[bool] = Form(True),
    fov_width_m: Optional[float] = Form(250.0),
    fov_height_m: Optional[float] = Form(250.0),
    calibrated_area_ha: Optional[float] = Form(None)
):
    """
    Full 5-Stage Pipeline execution for single-frame image upload.
    """
    return await _run_detection_pipeline(
        file=file,
        latitude=latitude,
        longitude=longitude,
        forest_type=forest_type,
        temperature_c=temperature_c,
        humidity_percent=humidity_percent,
        wind_speed_kmh=wind_speed_kmh,
        sensor_anomaly=sensor_anomaly,
        is_calibrated=is_calibrated,
        fov_width_m=fov_width_m,
        fov_height_m=fov_height_m,
        calibrated_area_ha=calibrated_area_ha,
        temporal_mode=False,
    )


@router.post("/stream-frame", response_model=dict)
async def process_stream_frame(
    file: UploadFile = File(...),
    source_id: str = Form("cam_01"),
    k: int = Form(3),
    n: int = Form(5),
    reset: bool = Form(False),
    latitude: Optional[float] = Form(11.6664),
    longitude: Optional[float] = Form(76.6291),
    forest_type: Optional[str] = Form("tropical_dry_forest"),
    temperature_c: Optional[float] = Form(34.2),
    humidity_percent: Optional[float] = Form(22.0),
    wind_speed_kmh: Optional[float] = Form(26.5),
    sensor_anomaly: Optional[bool] = Form(False),
    is_calibrated: Optional[bool] = Form(True),
    fov_width_m: Optional[float] = Form(250.0),
    fov_height_m: Optional[float] = Form(250.0),
    calibrated_area_ha: Optional[float] = Form(None)
):
    """
    Sequential frame endpoint enforcing Paper Eq. (3) temporal persistence:
    triggers confirmation & carbon/alert dispatch only when >= k frames
    within a sliding window of n frames exceed tau_c = 0.25.
    """
    return await _run_detection_pipeline(
        file=file,
        latitude=latitude,
        longitude=longitude,
        forest_type=forest_type,
        temperature_c=temperature_c,
        humidity_percent=humidity_percent,
        wind_speed_kmh=wind_speed_kmh,
        sensor_anomaly=sensor_anomaly,
        is_calibrated=is_calibrated,
        fov_width_m=fov_width_m,
        fov_height_m=fov_height_m,
        calibrated_area_ha=calibrated_area_ha,
        temporal_mode=True,
        source_id=source_id,
        temporal_k=k,
        temporal_n=n,
        temporal_reset=reset,
    )


@router.post("/stream-reset", response_model=dict)
async def reset_stream_window(source_id: Optional[str] = Query(None)):
    """Clears the sliding temporal persistence window for a camera or all cameras."""
    temporal_tracker.reset(source_id)
    return {
        "status": "reset",
        "source_id": source_id or "all",
    }


@router.get("", response_model=List[dict])
async def list_detections(
    limit: int = Query(20, ge=1, le=100),
    skip: int = Query(0, ge=0),
    status: Optional[str] = Query(None)
):
    """
    Retrieves recent fire and smoke detection records.
    """
    db = get_database()
    if db is None:
        return []

    try:
        query = {}
        if status:
            query["status"] = status

        cursor = db["detections"].find(query).sort("timestamp", -1).skip(skip).limit(limit)
        detections = []
        async for doc in cursor:
            detections.append(fix_mongo_id(doc))
        return detections
    except Exception:
        return []


@router.get("/{detection_id}", response_model=dict)
async def get_detection_by_id(detection_id: str):
    """
    Fetches a specific fire detection record along with its carbon estimation and alerts.
    """
    db = get_database()
    if db is None:
        raise HTTPException(status_code=503, detail="Database connection unavailable.")

    try:
        obj_id = ObjectId(detection_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid detection ID format.")

    detection = await db["detections"].find_one({"_id": obj_id})
    if not detection:
        raise HTTPException(status_code=404, detail="Detection record not found.")

    detection = fix_mongo_id(detection)

    carbon = await db["carbon_estimations"].find_one({"detection_id": detection_id})
    if carbon:
        carbon = fix_mongo_id(carbon)

    alerts_cursor = db["alerts"].find({"detection_id": detection_id})
    alerts = []
    async for alt in alerts_cursor:
        alerts.append(fix_mongo_id(alt))

    return {
        "detection": detection,
        "carbon_estimation": carbon,
        "alerts": alerts
    }
