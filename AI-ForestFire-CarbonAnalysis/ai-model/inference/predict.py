import os
import cv2
import logging
from typing import List, Dict, Any
from ultralytics import YOLO
from Backend.app.config import settings

logger = logging.getLogger(__name__)

class ForestFireDetector:
    def __init__(self, model_path: str = None):
        self.model_path = model_path or settings.MODEL_PATH
        self.model = None
        self.classes_map = {}
        self._load_model()

    def _load_model(self):
        try:
            logger.info(f"Loading custom fine-tuned YOLO model from: {self.model_path}")
            if os.path.exists(self.model_path):
                self.model = YOLO(self.model_path)
                self.classes_map = self.model.names
                logger.info(f"Custom Wildfire Model loaded successfully! Classes: {self.classes_map}")
                return
            else:
                logger.warning(f"Trained weights not found at {self.model_path}. Attempting local base model...")
        except Exception as e:
            logger.error(f"Error loading model from {self.model_path}: {e}")

        # Fallback to local base model if training is in progress
        local_base = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "models", "yolov8n.pt")
        if os.path.exists(local_base):
            self.model = YOLO(local_base)
            self.classes_map = self.model.names
            logger.info("Base YOLOv8 architecture loaded.")
        else:
            self.model = YOLO("yolov8n.pt")
            self.classes_map = self.model.names

    def reload(self, new_model_path: str = None):
        """Reloads the model weights, e.g. after fresh training completion."""
        if new_model_path:
            self.model_path = new_model_path
        self._load_model()

    def run_inference(self, image_path: str, confidence_threshold: float = None) -> List[Dict[str, Any]]:
        """
        Runs object detection on the provided image and extracts real coordinates of fire/smoke.
        Supports 5-class custom wildfire taxonomy:
          - 'Large fire', 'Medium fire', 'Small fire' -> mapped to 'fire'
          - 'Heavy smoke', 'Low smoke' -> mapped to 'smoke'
        """
        if self.model is None:
            logger.error("YOLO model is not initialized.")
            return []

        conf_threshold = confidence_threshold or settings.CONFIDENCE_THRESHOLD
        
        img = cv2.imread(image_path)
        if img is None:
            logger.error(f"Could not load image: {image_path}")
            return []

        # Run inference
        results = self.model(img, conf=conf_threshold, verbose=False)
        formatted_detections = []

        for result in results:
            boxes = result.boxes
            for box in boxes:
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                conf = float(box.conf[0])
                class_id = int(box.cls[0])
                raw_label = str(self.classes_map.get(class_id, "unknown"))
                lower_name = raw_label.lower()

                # Categorize into target domain (fire or smoke)
                if "fire" in lower_name or "flame" in lower_name:
                    detected_class = "fire"
                elif "smoke" in lower_name or "plume" in lower_name:
                    detected_class = "smoke"
                else:
                    detected_class = raw_label

                if detected_class in ["fire", "smoke"]:
                    formatted_detections.append({
                        "class_name": detected_class,
                        "raw_class_name": raw_label,
                        "confidence": round(conf, 4),
                        "box": {
                            "x_min": round(x1, 2),
                            "y_min": round(y1, 2),
                            "x_max": round(x2, 2),
                            "y_max": round(y2, 2)
                        }
                    })

        return formatted_detections
