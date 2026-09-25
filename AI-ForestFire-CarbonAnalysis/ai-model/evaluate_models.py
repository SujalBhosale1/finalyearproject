import os
import glob
import logging
from ultralytics import YOLO
from PIL import Image

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("evaluate_models")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")
YOLO_FIRE_MODEL = os.path.join(MODELS_DIR, "yolov8n_fire.pt")
YOLO_BASE_MODEL = os.path.join(MODELS_DIR, "yolov8n.pt")
DATASET_YAML = os.path.join(BASE_DIR, "datasets", "fire_smoke_dataset.yaml")
BENCHMARK_BOWFIRE_DIR = r"P:\Main Project\Finalyr_project\ML_Models\bowfire"


def evaluate_yolo_performance():
    model_path = YOLO_FIRE_MODEL if os.path.exists(YOLO_FIRE_MODEL) else YOLO_BASE_MODEL
    logger.info(f"Evaluating YOLO model: {model_path}")
    
    model = YOLO(model_path)
    val_results = model.val(data=DATASET_YAML, split="val", verbose=False)
    
    metrics = {
        "model_path": model_path,
        "mAP50": round(float(val_results.box.map50), 4),
        "mAP50-95": round(float(val_results.box.map), 4),
        "precision": round(float(val_results.box.mp), 4),
        "recall": round(float(val_results.box.mr), 4)
    }
    
    logger.info("YOLO Model Evaluation Metrics:")
    for k, v in metrics.items():
        logger.info(f"  {k}: {v}")

    # Benchmark test on BOWFIRE test images
    if os.path.exists(BENCHMARK_BOWFIRE_DIR):
        test_pngs = glob.glob(os.path.join(BENCHMARK_BOWFIRE_DIR, "*.png"))[:10]
        logger.info(f"Running inference on {len(test_pngs)} sample benchmark images from BOWFIRE...")
        total_detections = 0
        for img_path in test_pngs:
            res = model(img_path, conf=0.25, verbose=False)
            num_boxes = len(res[0].boxes)
            total_detections += num_boxes
        logger.info(f"BOWFIRE Benchmark Inference: Detected {total_detections} bounding boxes across {len(test_pngs)} test images.")
        metrics["bowfire_sample_detections"] = total_detections

    return metrics


if __name__ == "__main__":
    evaluate_yolo_performance()
