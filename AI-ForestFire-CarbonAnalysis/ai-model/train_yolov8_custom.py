import os
import shutil
import json
import logging
import torch
from ultralytics import YOLO

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("train_yolov8_custom")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_YAML = os.path.join(BASE_DIR, "datasets", "fire_smoke_dataset.yaml")
MODELS_DIR = os.path.join(BASE_DIR, "models")
OUTPUT_MODEL_PATH = os.path.join(MODELS_DIR, "yolov8n_fire.pt")
METRICS_OUTPUT_PATH = os.path.join(MODELS_DIR, "training_metrics.json")
RUNS_DIR = os.path.join(BASE_DIR, "runs")


def train_custom_wildfire_model(epochs: int = 15, batch: int = 16, imgsz: int = 640):
    os.makedirs(MODELS_DIR, exist_ok=True)
    os.makedirs(RUNS_DIR, exist_ok=True)

    # 1. Device selection
    device = 0 if torch.cuda.is_available() else "cpu"
    device_name = torch.cuda.get_device_name(0) if torch.cuda.is_available() else "CPU"
    logger.info(f"Target Compute Device: {device} ({device_name})")

    # 2. Base model architecture
    base_weights = os.path.join(MODELS_DIR, "yolov8n.pt")
    model_source = base_weights if os.path.exists(base_weights) else "yolov8n.pt"
    logger.info(f"Initializing YOLOv8 architecture from: {model_source}")
    model = YOLO(model_source)

    logger.info(f"Dataset configuration: {DATASET_YAML}")
    logger.info(f"Hyperparameters -> Epochs: {epochs} | Batch: {batch} | Image Size: {imgsz}")

    # 3. Model training on custom dataset
    train_results = model.train(
        data=DATASET_YAML,
        epochs=epochs,
        batch=batch,
        imgsz=imgsz,
        device=device,
        workers=4 if torch.cuda.is_available() else 2,
        project=RUNS_DIR,
        name="wildfire_custom_train",
        exist_ok=True,
        verbose=True,
        save=True,
        patience=5
    )

    logger.info("Training epochs completed successfully.")

    # 4. Copy best weights
    best_weights = os.path.join(RUNS_DIR, "wildfire_custom_train", "weights", "best.pt")
    if os.path.exists(best_weights):
        shutil.copy(best_weights, OUTPUT_MODEL_PATH)
        logger.info(f"Saved best model weights to: {OUTPUT_MODEL_PATH}")
    else:
        model.save(OUTPUT_MODEL_PATH)
        logger.info(f"Saved model instance to: {OUTPUT_MODEL_PATH}")

    # 5. Full Validation on Validation Split
    logger.info("Running evaluation on validation split...")
    val_model = YOLO(OUTPUT_MODEL_PATH)
    val_metrics = val_model.val(data=DATASET_YAML, split="val", device=device)

    # 6. Full Evaluation on Test Split (Paper 2 Table IV requirement)
    logger.info("Running evaluation on test split (Paper 2 Table IV protocol)...")
    test_metrics = val_model.val(data=DATASET_YAML, split="test", device=device)

    metrics_summary = {
        "device": device_name,
        "epochs": epochs,
        "batch_size": batch,
        "imgsz": imgsz,
        "val_mAP50": round(float(val_metrics.box.map50), 4),
        "val_mAP50_95": round(float(val_metrics.box.map), 4),
        "val_precision": round(float(val_metrics.box.mp), 4),
        "val_recall": round(float(val_metrics.box.mr), 4),
        "test_mAP50": round(float(test_metrics.box.map50), 4),
        "test_mAP50_95": round(float(test_metrics.box.map), 4),
        "test_precision": round(float(test_metrics.box.mp), 4),
        "test_recall": round(float(test_metrics.box.mr), 4),
        "classes": list(val_metrics.names.values())
    }

    with open(METRICS_OUTPUT_PATH, "w") as f:
        json.dump(metrics_summary, f, indent=2)

    logger.info("=== FINAL TEST SPLIT METRICS (PAPER 2 TABLE IV) ===")
    logger.info(f"Precision: {metrics_summary['test_precision']}")
    logger.info(f"Recall:    {metrics_summary['test_recall']}")
    logger.info(f"mAP@0.50:  {metrics_summary['test_mAP50']}")
    logger.info(f"mAP@0.5:0.95: {metrics_summary['test_mAP50_95']}")
    logger.info(f"Classes:   {metrics_summary['classes']}")

    return metrics_summary


if __name__ == "__main__":
    train_custom_wildfire_model(epochs=15, batch=16, imgsz=640)
