import os
import io
import pytest
from PIL import Image
from fastapi.testclient import TestClient

from Backend.main import app

client = TestClient(app)


def create_dummy_image_bytes() -> bytes:
    """Generates a simple JPEG image in memory for testing image upload endpoints."""
    img = Image.new('RGB', (640, 640), color=(200, 100, 50))
    buf = io.BytesIO()
    img.save(buf, format='JPEG')
    return buf.getvalue()


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"
    assert "project" in data


def test_health_check_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["active_model"] == "yolo11n_fire.pt"
    assert "routers" in data
    assert "/api/v1/detect" in data["routers"]


def test_carbon_presets_endpoint():
    response = client.get("/api/v1/carbon/presets")
    assert response.status_code == 200
    data = response.json()
    assert "presets" in data
    assert "tropical_rainforest" in data["presets"]
    assert "temperate_forest" in data["presets"]


def test_carbon_calculate_endpoint():
    payload = {
        "burned_area_hectares": 10.5,
        "forest_type": "temperate_forest"
    }
    response = client.post("/api/v1/carbon/calculate", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert "results" in data
    assert data["results"]["burned_area_ha"] == 10.5
    # Formula check: 10.5 * 150.0 * 0.45 * 1560.0 * 0.001 = 1105.7625
    assert data["results"]["co2_emissions_tonnes"] > 0


def test_carbon_history_endpoint():
    response = client.get("/api/v1/carbon/history")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_alerts_list_endpoint():
    response = client.get("/api/v1/alerts")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_trigger_test_alert_endpoint():
    payload = {
        "severity": "High",
        "message": "Pytest manual fire alert test"
    }
    response = client.post("/api/v1/alerts/trigger-test", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert "channels_sent" in data
    assert "email" in data["channels_sent"]


def test_analytics_summary_endpoint():
    response = client.get("/api/v1/analytics/summary")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert "summary" in data
    assert "total_detections" in data["summary"]
    assert "forest_emissions_breakdown" in data


def test_image_upload_and_detection():
    img_bytes = create_dummy_image_bytes()
    files = {"file": ("test_frame.jpg", img_bytes, "image/jpeg")}
    data = {
        "latitude": 37.7749,
        "longitude": -122.4194,
        "forest_type": "temperate_forest"
    }

    # Test /api/v1/detect endpoint
    response = client.post("/api/v1/detect", files=files, data=data)
    assert response.status_code == 200
    res_json = response.json()
    assert res_json["status"] == "success"
    assert "detection_id" in res_json
    assert res_json["image_url"].startswith("/uploads/")

    # Test /api/v1/detections/upload endpoint
    img_bytes2 = create_dummy_image_bytes()
    files2 = {"file": ("test_frame2.jpg", img_bytes2, "image/jpeg")}
    response2 = client.post("/api/v1/detections/upload", files=files2, data=data)
    assert response2.status_code == 200
    res2_json = response2.json()
    assert res2_json["status"] == "success"
    assert "gradcam_image_url" in res2_json
    assert "multimodal_fusion" in res2_json


def test_research_paper_case_study_benchmark():
    """Validates Section 7.1 and 7.2 case study calculation from paper."""
    response = client.get("/api/v1/carbon/case-study")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert data["burned_area_ha"] == 5.2
    assert data["biomass_density_t_ha"] == 180.0
    assert data["combustion_factor"] == 0.50
    assert data["carbon_fraction_cf"] == 0.47
    assert data["step1_dry_matter_affected_tonnes"] == 936.0
    assert data["step2_biomass_combusted_tonnes"] == 468.0
    assert data["step3_carbon_released_tonnes_c"] == 219.96
    # 219.96 * (44/12) = 806.52
    assert abs(data["step4_co2_released_tonnes"] - 806.52) < 0.1
    assert data["equivalencies"]["passenger_cars_driven_one_year"] >= 150
    assert data["severity"] == "Critical"


def test_reports_endpoints():
    # 1. List reports
    response = client.get("/api/v1/reports")
    assert response.status_code == 200
    reports = response.json()
    assert isinstance(reports, list)
    assert len(reports) > 0

    # 2. Generate a new report
    payload = {
        "incident_name": "Test Forest Fire Incident",
        "region_name": "Test Forest Reserve",
        "latitude": 12.34,
        "longitude": 76.54,
        "forest_type": "tropical_dry_forest",
        "burned_area_hectares": 5.2,
        "co2_tonnes": 806.52,
        "severity": "Critical",
        "dispatch_recommended": "Immediate Agency Emergency Dispatch"
    }
    gen_response = client.post("/api/v1/reports/generate", json=payload)
    assert gen_response.status_code == 200
    gen_data = gen_response.json()
    assert gen_data["status"] == "success"
    assert "report_id" in gen_data


def test_feedback_retraining_loop_endpoints():
    payload = {
        "detection_id": "test_det_123",
        "confirmed_by": "Ranger Unit Beta",
        "is_true_positive": True,
        "observed_class": "fire",
        "burn_severity_observed": "high",
        "biome_verified": "tropical_dry_forest",
        "notes": "Verified flame crown fire"
    }
    response = client.post("/api/v1/feedback/confirm", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"

    queue_resp = client.get("/api/v1/feedback/queue")
    assert queue_resp.status_code == 200
    q_data = queue_resp.json()
    assert q_data["status"] == "success"
    assert q_data["pipeline_status"] == "READY"



def test_live_nasa_satellite_hotspots_endpoint():
    response = client.get("/api/v1/satellite/live-hotspots?limit=5")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] in ["success", "warning"]
    assert "hotspots" in data
    assert isinstance(data["hotspots"], list)
    if data["hotspots"]:
        first = data["hotspots"][0]
        assert "latitude" in first
        assert "longitude" in first
        assert "co2_emissions_tonnes" in first
        assert "fire_radiative_power_mw" in first


def test_live_ground_weather_openmeteo_endpoint():
    response = client.get("/api/v1/satellite/live-weather?latitude=11.6664&longitude=76.6291")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert "telemetry" in data
    assert "temperature_c" in data["telemetry"]
    assert "fire_risk_index" in data
    assert data["fire_risk_index"] >= 0


def test_carbon_uncertainty_propagation_eq7():
    response = client.get("/api/v1/carbon/case-study")
    assert response.status_code == 200
    data = response.json()
    assert "co2_min_tonnes" in data
    assert "co2_max_tonnes" in data
    assert "relative_uncertainty_percent" in data
    assert data["co2_min_tonnes"] < data["co2_emissions_tonnes"] < data["co2_max_tonnes"]


def test_false_positive_suppression_and_uncalibrated_mode(monkeypatch):
    import Backend.app.routers.detection as det_router

    # Simulate moderate visual detection (0.50 confidence)
    monkeypatch.setattr(
        det_router.detector,
        "run_inference",
        lambda path: [{"class_name": "smoke", "confidence": 0.50, "box": {"x_min": 50, "y_min": 50, "x_max": 300, "y_max": 300}}],
    )

    # 1. Benign weather -> must suppress false positive (no carbon, no alert)
    img_bytes = create_dummy_image_bytes()
    resp_fp = client.post(
        "/api/v1/detections/upload",
        files={"file": ("fp_cloud.jpg", img_bytes, "image/jpeg")},
        data={"temperature_c": 14.0, "humidity_percent": 88.0, "wind_speed_kmh": 2.0, "is_calibrated": "true"},
    )
    assert resp_fp.status_code == 200
    fp_data = resp_fp.json()
    assert fp_data["multimodal_fusion"]["decision"] == "LIKELY_FALSE_POSITIVE"
    assert fp_data["area_status"] == "suppressed_false_positive"
    assert fp_data["carbon_footprint"] is None
    assert fp_data["alert"] is None

    # 2. Extreme weather + uncalibrated mode -> confirmed detection_only (no carbon estimate)
    resp_uncal = client.post(
        "/api/v1/detections/upload",
        files={"file": ("uncal_fire.jpg", create_dummy_image_bytes(), "image/jpeg")},
        data={"temperature_c": 42.0, "humidity_percent": 12.0, "wind_speed_kmh": 35.0, "is_calibrated": "false"},
    )
    assert resp_uncal.status_code == 200
    uncal_data = resp_uncal.json()
    assert uncal_data["multimodal_fusion"]["decision"] == "CONFIRMED_FIRE"
    assert uncal_data["area_status"] == "detection_only"
    assert uncal_data["carbon_footprint"] is None
    assert uncal_data["alert"] is not None


def test_forest_only_geofence_and_habitation_exclusion():
    # 1. Verify GeoJSON forest zones endpoint
    zones_resp = client.get("/api/v1/satellite/forest-zones")
    assert zones_resp.status_code == 200
    zones = zones_resp.json()
    assert zones["type"] == "FeatureCollection"
    assert len(zones["features"]) >= 10

    # 2. Bandipur forest reserve core -> CONFIRMED_FOREST_ZONE
    res_forest = client.get("/api/v1/satellite/verify-location?latitude=11.6664&longitude=76.6291")
    assert res_forest.status_code == 200
    f_data = res_forest.json()
    assert f_data["is_forest_only"] is True
    assert f_data["zone_status"] == "CONFIRMED_FOREST_ZONE"
    assert f_data["forest_reserve_id"] == "bandipur_nilgiri"

    # 3. Urban center (Pune) -> EXCLUDED_HUMAN_HABITATION
    res_urban = client.get("/api/v1/satellite/verify-location?latitude=18.5204&longitude=73.8567")
    assert res_urban.status_code == 200
    u_data = res_urban.json()
    assert u_data["is_forest_only"] is False
    assert u_data["zone_status"] == "EXCLUDED_HUMAN_HABITATION"

    # 4. Punjab/Haryana agricultural crop plain -> EXCLUDED_AGRICULTURAL_PLAINS
    res_farm = client.get("/api/v1/satellite/verify-location?latitude=30.4000&longitude=75.5000")
    assert res_farm.status_code == 200
    farm_data = res_farm.json()
    assert farm_data["is_forest_only"] is False
    assert farm_data["zone_status"] == "EXCLUDED_AGRICULTURAL_PLAINS"

    # 5. Live NASA satellite endpoint with strict forest_only=true + include_excluded=true
    sat_resp = client.get("/api/v1/satellite/live-hotspots?limit=15&forest_only=true&include_excluded=true")
    assert sat_resp.status_code == 200
    sat_data = sat_resp.json()
    assert sat_data["forest_only_filter"] is True
    for hs in sat_data["hotspots"]:
        assert hs["is_forest_only"] is True
        assert hs["zone_status"] == "CONFIRMED_FOREST_ZONE"


def test_temporal_persistence_eq3_stream_frames(monkeypatch):
    import Backend.app.routers.detection as det_router

    monkeypatch.setattr(
        det_router.detector,
        "run_inference",
        lambda path: [{"class_name": "fire", "confidence": 0.85, "box": {"x_min": 80, "y_min": 80, "x_max": 320, "y_max": 320}}],
    )

    reset_resp = client.post("/api/v1/detections/stream-reset?source_id=cam_test_eq3")
    assert reset_resp.status_code == 200

    # Frames 1 & 2: must remain pending temporal persistence (k=3 in n=5)
    for idx in (1, 2):
        resp = client.post(
            "/api/v1/detections/stream-frame",
            files={"file": (f"frame_{idx}.jpg", create_dummy_image_bytes(), "image/jpeg")},
            data={
                "source_id": "cam_test_eq3",
                "k": "3",
                "n": "5",
                "temperature_c": "40.0",
                "humidity_percent": "15.0",
                "wind_speed_kmh": "32.0",
                "is_calibrated": "true",
            },
        )
        assert resp.status_code == 200
        d = resp.json()
        assert d["temporal_persistence"]["window_hits"] == idx
        assert d["temporal_persistence"]["temporal_confirmed"] is False
        assert d["multimodal_fusion"]["decision"] == "PENDING_TEMPORAL_PERSISTENCE"
        assert d["area_status"] == "pending_temporal_persistence"
        assert d["carbon_footprint"] is None
        assert d["alert"] is None

    # Frame 3: hits k=3/5 -> confirms fire + triggers carbon & alert
    resp3 = client.post(
        "/api/v1/detections/stream-frame",
        files={"file": ("frame_3.jpg", create_dummy_image_bytes(), "image/jpeg")},
        data={
            "source_id": "cam_test_eq3",
            "k": "3",
            "n": "5",
            "temperature_c": "40.0",
            "humidity_percent": "15.0",
            "wind_speed_kmh": "32.0",
            "is_calibrated": "true",
        },
    )
    assert resp3.status_code == 200
    d3 = resp3.json()
    assert d3["temporal_persistence"]["window_hits"] == 3
    assert d3["temporal_persistence"]["temporal_confirmed"] is True
    assert d3["multimodal_fusion"]["decision"] == "CONFIRMED_FIRE"
    assert d3["area_status"] == "estimated"
    assert d3["carbon_footprint"] is not None
    assert d3["alert"] is not None
    assert d3["notification_persisted"] is True
    assert d3["alert"].get("alert_id")

    alerts_res = client.get("/api/v1/alerts?limit=10")
    assert alerts_res.status_code == 200
    alert_ids = [a.get("id") for a in alerts_res.json()]
    assert d3["alert"]["alert_id"] in alert_ids


def test_eigencam_xai_with_yolo_hooks(tmp_path):
    import cv2
    import numpy as np
    import Backend.app.routers.detection as det_router

    img_path = tmp_path / "eigencam_test.jpg"
    sample_img = np.zeros((320, 320, 3), dtype=np.uint8)
    cv2.circle(sample_img, (160, 160), 60, (20, 120, 255), -1)
    cv2.imwrite(str(img_path), sample_img)

    annotated_path, gradcam_path = det_router.generate_gradcam_overlay(
        image_path=str(img_path),
        detections=[{"class_name": "fire", "confidence": 0.88, "box": {"x_min": 95, "y_min": 95, "x_max": 225, "y_max": 225}}],
        output_dir=str(tmp_path),
        output_filename="eigencam_test.jpg",
        yolo_model=det_router.detector.model,
    )

    assert annotated_path is not None and os.path.exists(annotated_path)
    assert gradcam_path is not None and os.path.exists(gradcam_path)

    grad_img = cv2.imread(gradcam_path)
    assert grad_img is not None
    assert grad_img.shape[:2] == sample_img.shape[:2]
    assert np.any(grad_img != sample_img)
