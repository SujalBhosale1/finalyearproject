import os
import shutil
import logging
from ultralytics import YOLO

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("train_yolov8")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_YAML = os.path.join(BASE_DIR, "datasets", "fire_smoke_dataset.yaml")
MODELS_DIR = os.path.join(BASE_DIR, "models")
OUTPUT_MODEL_PATH = os.path.join(MODELS_DIR, "yolov8n_fire.pt")
BASE_MODEL_PATH = os.path.join(MODELS_DIR, "yolov8n.pt")


def train_fire_detection_model(epochs: int = 5, imgsz: int = 640):
    logger.info("Initializing YOLOv8 model for fine-tuning...")
    
    # Check if local base model exists, else fallback to downloading yolov8n.pt
    model_source = BASE_MODEL_PATH if os.path.exists(BASE_MODEL_PATH) else "yolov8n.pt"
    logger.info(f"Loading weights from: {model_source}")
    
    model = YOLO(model_source)

    logger.info(f"Starting training on dataset configuration: {DATASET_YAML}")
    logger.info(f"Epochs: {epochs} | Image Size: {imgsz}")

    # Train model
    results = model.train(
        data=DATASET_YAML,
        epochs=epochs,
        imgsz=imgsz,
        batch=8,
        workers=2,
        project=os.path.join(BASE_DIR, "runs"),
        name="fire_smoke_train",
        exist_ok=True,
        verbose=True
    )

    logger.info("Model fine-tuning completed successfully!")

    # Copy best weights to target destination
    best_weights = os.path.join(BASE_DIR, "runs", "fire_smoke_train", "weights", "best.pt")
    if os.path.exists(best_weights):
        shutil.copy(best_weights, OUTPUT_MODEL_PATH)
        logger.info(f"Saved fine-tuned best model weights to: {OUTPUT_MODEL_PATH}")
    else:
        # Fallback to model save
        model.save(OUTPUT_MODEL_PATH)
        logger.info(f"Saved model instance to: {OUTPUT_MODEL_PATH}")

    # Validate model
    val_results = model.val(data=DATASET_YAML)
    logger.info("Validation Results Metrics:")
    logger.info(f"mAP50: {val_results.box.map50:.4f}")
    logger.info(f"mAP50-95: {val_results.box.map:.4f}")
    
    return val_results


if __name__ == "__main__":
    train_fire_detection_model(epochs=5, imgsz=640)
