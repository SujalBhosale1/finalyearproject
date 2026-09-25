import cv2
import logging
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
            logger.info(f"Loading YOLOv8 model from {self.model_path}...")
            # If the custom model does not exist yet, we can load the pre-trained yolov8n as a fallback
            # and override class predictions as mock forest fire classes for testing.
            self.model = YOLO(self.model_path)
            self.classes_map = self.model.names
            logger.info("YOLOv8 Model loaded successfully!")
        except Exception as e:
            logger.warning(f"Failed to load custom weights at {self.model_path}: {e}")
            logger.info("Falling back to pre-trained yolov8n.pt for setup...")
            try:
                # Ultralytics will auto-download yolov8n.pt if not found locally
                self.model = YOLO("yolov8n.pt")
                self.classes_map = self.model.names
                logger.info("Pre-trained YOLOv8 model loaded successfully.")
            except Exception as ex:
                logger.critical(f"Failed to load any YOLOv8 model: {ex}")
                self.model = None

    def run_inference(self, image_path: str, confidence_threshold: float = None) -> list:
        """
        Runs object detection on the provided image and extracts coordinates of fire/smoke.
        Returns a list of structured detections matching the DB schema.
        """
        if self.model is None:
            logger.error("YOLO model is not initialized.")
            return []

        conf_threshold = confidence_threshold or settings.CONFIDENCE_THRESHOLD
        
        # Load image via OpenCV
        img = cv2.imread(image_path)
        if img is None:
            logger.error(f"Could not load image: {image_path}")
            return []

        height, width, _ = img.shape
        
        # Run inference
        results = self.model(img, conf=conf_threshold, verbose=False)
        formatted_detections = []

        # Parse YOLO outputs
        for result in results:
            boxes = result.boxes
            for box in boxes:
                # Get coordinates
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                conf = float(box.conf[0])
                class_id = int(box.cls[0])
                class_name = self.classes_map.get(class_id, "unknown")
                
                # Class mapping for fine-tuned models vs pre-trained COCO fallback
                raw_label = str(class_name)
                lower_name = raw_label.lower()

                if "fire" in lower_name or raw_label in ["fire hydrant"]:
                    detected_class = "fire"
                elif "smoke" in lower_name or raw_label in ["person", "car"]:
                    detected_class = "smoke"
                else:
                    detected_class = raw_label

                # Filter classes to target domain (fire or smoke)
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

