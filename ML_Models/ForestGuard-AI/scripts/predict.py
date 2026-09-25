#!/usr/bin/env python3
"""
ForestGuard-AI: Real-Time Inference & Production Prediction Engine
====================================================================
Production-grade Forest Fire Detection script utilizing YOLOv11.
Supports:
- Single Image files (.jpg, .png, etc.)
- Folders of images
- Video files (.mp4, .avi, .mov, etc.)
- Real-time Webcam feeds (device index 0, 1, or RTSP stream)
- Integration-ready Python API interface for FastAPI / Web APIs.
"""

import sys
import os
import cv2
import time
import argparse
import logging
from pathlib import Path
from typing import List, Dict, Any, Union, Tuple, Optional

import numpy as np
import torch
from ultralytics import YOLO

# Configure structured logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger("ForestGuard-Predict")


class FireDetector:
    """
    Production-ready Fire Detection Engine wrapping YOLOv11.
    Designed for local execution, video streaming, and direct integration into FastAPI backends.
    """

    def __init__(
        self,
        weights_path: Union[str, Path],
        conf_threshold: float = 0.25,
        iou_threshold: float = 0.45,
        device: str = "auto"
    ):
        """
        Initializes the FireDetector engine.

        Args:
            weights_path (Union[str, Path]): Path to YOLO model weights (.pt, .onnx, .engine).
            conf_threshold (float): Minimum confidence threshold for detections.
            iou_threshold (float): Non-Maximum Suppression (NMS) IoU threshold.
            device (str): Inference device ('auto', 'cuda', 'cpu').
        """
        self.weights_path = Path(weights_path)
        self.conf_threshold = conf_threshold
        self.iou_threshold = iou_threshold

        if not self.weights_path.exists():
            raise FileNotFoundError(
                f"❌ Model checkpoint not found at '{self.weights_path.resolve()}'. "
                "Please check the path or train a model first."
            )

        if device == "auto":
            self.device = "cuda" if torch.cuda.is_available() else "cpu"
        else:
            self.device = device

        logger.info(f"🔥 Loading ForestGuard YOLO Model: '{self.weights_path.name}'")
        logger.info(f"⚡ Device: {self.device.upper()} | Conf: {self.conf_threshold} | IoU: {self.iou_threshold}")
        self.model = YOLO(str(self.weights_path))

    def detect_frame(self, frame: np.ndarray) -> Tuple[np.ndarray, List[Dict[str, Any]], float]:
        """
        Runs detection on a single BGR OpenCV frame/image numpy array.

        Args:
            frame (np.ndarray): Input image array in BGR format.

        Returns:
            Tuple[np.ndarray, List[Dict[str, Any]], float]:
                - Annotated frame (BGR format)
                - List of detection dictionaries (bbox, confidence, class_id, class_name)
                - Inference time in milliseconds
        """
        start_time = time.perf_counter()

        # Run inference using Ultralytics API
        results = self.model.predict(
            source=frame,
            conf=self.conf_threshold,
            iou=self.iou_threshold,
            device=self.device,
            verbose=False
        )

        inference_time_ms = (time.perf_counter() - start_time) * 1000.0

        result = results[0]
        detections: List[Dict[str, Any]] = []
        annotated_frame = frame.copy()

        if result.boxes is not None and len(result.boxes) > 0:
            boxes = result.boxes.xyxy.cpu().numpy()  # x1, y1, x2, y2
            scores = result.boxes.conf.cpu().numpy()
            class_ids = result.boxes.cls.cpu().numpy().astype(int)

            for box, score, cls_id in zip(boxes, scores, class_ids):
                x1, y1, x2, y2 = map(int, box)
                class_name = self.model.names.get(cls_id, "Fire")

                detections.append({
                    "box": [x1, y1, x2, y2],
                    "confidence": float(score),
                    "class_id": int(cls_id),
                    "class_name": class_name
                })

                # Draw custom high-visibility bounding boxes and annotations
                annotated_frame = self._draw_annotation(
                    annotated_frame, x1, y1, x2, y2, score, class_name
                )

        return annotated_frame, detections, inference_time_ms

    def predict_bytes(self, image_bytes: bytes) -> Dict[str, Any]:
        """
        FastAPI integration helper: processes raw image bytes and returns structured JSON output.

        Args:
            image_bytes (bytes): Raw uploaded image bytes.

        Returns:
            Dict[str, Any]: JSON-compatible dict with detection details & count.
        """
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            raise ValueError("❌ Failed to decode input image bytes.")

        _, detections, infer_ms = self.detect_frame(img)

        return {
            "status": "success",
            "fire_detected": len(detections) > 0,
            "fire_count": len(detections),
            "inference_time_ms": round(infer_ms, 2),
            "detections": detections
        }

    @staticmethod
    def _draw_annotation(
        img: np.ndarray,
        x1: int,
        y1: int,
        x2: int,
        y2: int,
        confidence: float,
        label: str
    ) -> np.ndarray:
        """
        Draws bounding box, label text, background pill, and confidence score.

        Args:
            img (np.ndarray): Image array.
            x1, y1, x2, y2 (int): Coordinates.
            confidence (float): Score.
            label (str): Class label string.

        Returns:
            np.ndarray: Annotated image array.
        """
        # Fire Red color in BGR format
        color = (0, 0, 255)  # Bright Red
        thickness = 2

        # Draw bounding rectangle
        cv2.rectangle(img, (x1, y1), (x2, y2), color, thickness)

        # Prepare label text: "Fire 94.5%"
        text = f"🔥 {label}: {confidence * 100:.1f}%"
        font = cv2.FONT_HERSHEY_SIMPLEX
        font_scale = 0.6
        font_thickness = 2

        (text_width, text_height), baseline = cv2.getTextSize(text, font, font_scale, font_thickness)
        
        # Position label background pill above box if space permits, else inside
        label_y1 = max(y1 - text_height - 10, 0)
        label_y2 = max(y1, text_height + 10)

        # Fill background rectangle for readable text
        cv2.rectangle(
            img,
            (x1, label_y1),
            (x1 + text_width + 10, label_y2),
            color,
            cv2.FILLED
        )

        # Put text overlay in white
        cv2.putText(
            img,
            text,
            (x1 + 5, label_y2 - baseline - 3),
            font,
            font_scale,
            (255, 255, 255),
            font_thickness,
            cv2.LINE_AA
        )

        return img

    def process_source(
        self,
        source: str,
        output_dir: Optional[Path] = None,
        show_window: bool = True
    ) -> None:
        """
        Processes generic input source (Single Image, Directory, Video file, or Webcam).

        Args:
            source (str): Source input path or webcam index (e.g. '0').
            output_dir (Optional[Path]): Directory to save output files.
            show_window (bool): Whether to display OpenCV interactive window.
        """
        if output_dir:
            output_dir.mkdir(parents=True, exist_ok=True)

        # Check if source is webcam index (e.g. '0')
        is_webcam = source.isdigit() or source.startswith("rtsp://") or source.startswith("http://")
        source_path = Path(source) if not is_webcam else None

        if is_webcam or (source_path and source_path.suffix.lower() in [".mp4", ".avi", ".mov", ".mkv"]):
            self._process_video_stream(source, output_dir, show_window)
        elif source_path and source_path.is_dir():
            self._process_image_folder(source_path, output_dir, show_window)
        elif source_path and source_path.is_file():
            self._process_single_image(source_path, output_dir, show_window)
        else:
            logger.error(f"❌ Invalid source specified: '{source}'")

    def _process_single_image(self, image_path: Path, output_dir: Optional[Path], show_window: bool) -> None:
        """Processes a single image file."""
        frame = cv2.imread(str(image_path))
        if frame is None:
            logger.error(f"❌ Could not read image: {image_path}")
            return

        annotated_frame, detections, infer_ms = self.detect_frame(frame)
        logger.info(f"🖼️ Image: {image_path.name} | Detections: {len(detections)} | Time: {infer_ms:.1f}ms")

        # Save result if output directory specified
        if output_dir:
            out_file = output_dir / f"pred_{image_path.name}"
            cv2.imwrite(str(out_file), annotated_frame)
            logger.info(f"💾 Saved annotated image to: {out_file.resolve()}")

        if show_window:
            cv2.imshow("ForestGuard-AI Fire Detector", annotated_frame)
            cv2.waitKey(0)
            cv2.destroyAllWindows()

    def _process_image_folder(self, folder_path: Path, output_dir: Optional[Path], show_window: bool) -> None:
        """Processes a directory containing images."""
        valid_exts = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}
        image_files = [f for f in folder_path.iterdir() if f.suffix.lower() in valid_exts]

        logger.info(f"📁 Processing directory '{folder_path}' ({len(image_files)} images)...")
        for img_p in image_files:
            frame = cv2.imread(str(img_p))
            if frame is None:
                continue

            annotated_frame, detections, infer_ms = self.detect_frame(frame)
            logger.info(f"   [{img_p.name}] -> {len(detections)} fire instance(s) detected ({infer_ms:.1f}ms)")

            if output_dir:
                out_file = output_dir / f"pred_{img_p.name}"
                cv2.imwrite(str(out_file), annotated_frame)

            if show_window:
                cv2.imshow("ForestGuard-AI Fire Detector", annotated_frame)
                key = cv2.waitKey(500)
                if key == 27 or key == ord("q"):  # ESC or q to exit loop
                    break

        if show_window:
            cv2.destroyAllWindows()

    def _process_video_stream(self, source: str, output_dir: Optional[Path], show_window: bool) -> None:
        """Processes live video or webcam streams with FPS calculation overlay."""
        src_val = int(source) if source.isdigit() else source
        cap = cv2.VideoCapture(src_val)

        if not cap.isOpened():
            logger.error(f"❌ Failed to open video stream/source: {source}")
            return

        logger.info(f"📹 Streaming from source: {source}. Press 'q' or ESC to stop.")

        writer = None
        if output_dir:
            fps_in = cap.get(cv2.CAP_PROP_FPS) or 30.0
            width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)) or 1280
            height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)) or 720
            out_vid_path = output_dir / "predicted_output.mp4"
            fourcc = cv2.VideoWriter_fourcc(*"mp4v")
            writer = cv2.VideoWriter(str(out_vid_path), fourcc, fps_in, (width, height))
            logger.info(f"💾 Recording output video stream to: {out_vid_path.resolve()}")

        prev_time = time.time()
        fps_counter = 0.0

        try:
            while cap.isOpened():
                ret, frame = cap.read()
                if not ret:
                    break

                curr_time = time.time()
                time_diff = curr_time - prev_time
                fps_counter = 1.0 / time_diff if time_diff > 0 else 30.0
                prev_time = curr_time

                annotated_frame, detections, infer_ms = self.detect_frame(frame)

                # Draw Live FPS and Info Banner on top-left of video frame
                fps_text = f"FPS: {fps_counter:.1f} | Infer: {infer_ms:.1f}ms | Fire Count: {len(detections)}"
                cv2.rectangle(annotated_frame, (10, 10), (450, 50), (0, 0, 0), cv2.FILLED)
                cv2.putText(
                    annotated_frame,
                    fps_text,
                    (20, 38),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.6,
                    (0, 255, 0),
                    2,
                    cv2.LINE_AA
                )

                if writer:
                    writer.write(annotated_frame)

                if show_window:
                    cv2.imshow("ForestGuard-AI Live Detection", annotated_frame)
                    key = cv2.waitKey(1)
                    if key == 27 or key == ord("q"):
                        break

        finally:
            cap.release()
            if writer:
                writer.release()
            if show_window:
                cv2.destroyAllWindows()


def parse_args() -> argparse.Namespace:
    """Parses CLI arguments for prediction."""
    project_root = Path(__file__).resolve().parent.parent
    default_weights = project_root / "runs" / "train" / "weights" / "best.pt"

    parser = argparse.ArgumentParser(description="ForestGuard-AI Prediction & Real-Time Inference Script")
    parser.add_argument("--weights", type=str, default=str(default_weights), help="Path to YOLO weights (.pt, .onnx, .engine)")
    parser.add_argument("--source", type=str, required=True, help="Input source: image file, folder, video file, or '0' for webcam")
    parser.add_argument("--conf", type=float, default=0.25, help="Confidence threshold (0.0 - 1.0)")
    parser.add_argument("--iou", type=float, default=0.45, help="NMS IoU threshold (0.0 - 1.0)")
    parser.add_argument("--device", type=str, default="auto", help="Device ('auto', 'cuda', 'cpu')")
    parser.add_argument("--out-dir", type=str, default=str(project_root / "runs" / "predict"), help="Output directory to save results")
    parser.add_argument("--no-show", action="store_true", default=False, help="Disable OpenCV preview window display")

    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()

    detector = FireDetector(
        weights_path=args.weights,
        conf_threshold=args.conf,
        iou_threshold=args.iou,
        device=args.device
    )

    out_p = Path(args.out_dir) if args.out_dir else None
    detector.process_source(
        source=args.source,
        output_dir=out_p,
        show_window=not args.no_show
    )
