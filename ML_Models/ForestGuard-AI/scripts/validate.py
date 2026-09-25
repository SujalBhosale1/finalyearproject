#!/usr/bin/env python3
"""
ForestGuard-AI: YOLOv11 Validation & Test Evaluation Pipeline
============================================================
Evaluates a trained YOLOv11 model (defaulting to best.pt) against the test split:
- Computes Precision, Recall, mAP@0.5, mAP@0.5:0.95
- Evaluates inference speed latency (preprocess, inference, postprocess ms/img)
- Saves confusion matrices, precision-recall plots, and predictions to runs/val/
"""

import sys
import os
import argparse
import logging
from pathlib import Path
from typing import Dict, Any, Optional

import torch
from ultralytics import YOLO

# Configure structured logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger("ForestGuard-Validate")


class ForestGuardEvaluator:
    """
    Evaluates trained YOLOv11 models on specified dataset splits (test/val).
    """

    def __init__(self, weights_path: Path, data_yaml: Path, split: str = "test", device: str = "auto"):
        """
        Initializes evaluator with model weights and dataset configuration.

        Args:
            weights_path (Path): Path to model weights (.pt).
            data_yaml (Path): Path to dataset.yaml file.
            split (str): Split to evaluate ('test', 'val', or 'train').
            device (str): Device to run evaluation on ('auto', '0', 'cpu').
        """
        self.weights_path = weights_path
        self.data_yaml = data_yaml
        self.split = split

        # Validate weights exist
        if not self.weights_path.exists():
            raise FileNotFoundError(
                f"❌ Model weights not found at '{self.weights_path.resolve()}'. "
                "Please complete model training or provide valid path to best.pt."
            )

        # Validate dataset.yaml exists
        if not self.data_yaml.exists():
            raise FileNotFoundError(f"❌ Dataset YAML configuration not found at '{self.data_yaml.resolve()}'.")

        # Determine CUDA device
        if device == "auto":
            self.device = "cuda" if torch.cuda.is_available() else "cpu"
        else:
            self.device = device

        logger.info(f"🔍 Loading model weights from: {self.weights_path.resolve()}")
        logger.info(f"⚡ Evaluation Device: {self.device.upper()}")
        self.model = YOLO(str(self.weights_path))

    def evaluate(
        self,
        imgsz: int = 640,
        batch: int = 16,
        project: str = "runs",
        name: str = "val"
    ) -> Dict[str, Any]:
        """
        Runs evaluation loop on target dataset split and outputs comprehensive metrics.

        Args:
            imgsz (int): Image resolution size.
            batch (int): Evaluation batch size.
            project (str): Parent save directory.
            name (str): Evaluation run directory name.

        Returns:
            Dict[str, Any]: Summary metrics dictionary.
        """
        project_path = Path(project)
        if not project_path.is_absolute():
            project_path = Path(__file__).resolve().parent.parent / project

        logger.info(f"🏃 Starting Evaluation on Split: '{self.split}'")
        logger.info(f"   Image Size : {imgsz}")
        logger.info(f"   Batch Size : {batch}")

        try:
            results = self.model.val(
                data=str(self.data_yaml.resolve()),
                split=self.split,
                imgsz=imgsz,
                batch=batch,
                device=self.device,
                project=str(project_path.resolve()),
                name=name,
                exist_ok=True,
                plots=True,
                verbose=True
            )

            # Extract metrics dictionary safely
            box_metrics = results.box
            precision = float(box_metrics.mp) if hasattr(box_metrics, "mp") else 0.0
            recall = float(box_metrics.mr) if hasattr(box_metrics, "mr") else 0.0
            map50 = float(box_metrics.map50) if hasattr(box_metrics, "map50") else 0.0
            map50_95 = float(box_metrics.map) if hasattr(box_metrics, "map") else 0.0

            # Extract speed latency metrics
            speed = results.speed if hasattr(results, "speed") else {}
            prep_ms = speed.get("preprocess", 0.0)
            infer_ms = speed.get("inference", 0.0)
            post_ms = speed.get("postprocess", 0.0)
            total_fps = 1000.0 / (prep_ms + infer_ms + post_ms) if (prep_ms + infer_ms + post_ms) > 0 else 0.0

            logger.info("=" * 65)
            logger.info(f"🎯 EVALUATION RESULTS ON '{self.split.upper()}' SPLIT:")
            logger.info("=" * 65)
            logger.info(f"   Precision (P)       : {precision:.4f} ({precision * 100:.2f}%)")
            logger.info(f"   Recall (R)          : {recall:.4f} ({recall * 100:.2f}%)")
            logger.info(f"   mAP @ 0.5           : {map50:.4f} ({map50 * 100:.2f}%)")
            logger.info(f"   mAP @ 0.5:0.95      : {map50_95:.4f} ({map50_95 * 100:.2f}%)")
            logger.info("-" * 65)
            logger.info(f"   Pre-process Time    : {prep_ms:.2f} ms / image")
            logger.info(f"   Inference Time      : {infer_ms:.2f} ms / image")
            logger.info(f"   Post-process Time   : {post_ms:.2f} ms / image")
            logger.info(f"   Throughput Rate     : {total_fps:.1f} FPS")
            logger.info("=" * 65)
            logger.info(f"📊 Evaluation plots saved to: {(project_path / name).resolve()}")

            return {
                "precision": precision,
                "recall": recall,
                "map50": map50,
                "map50_95": map50_95,
                "speed_ms": speed,
                "fps": total_fps
            }

        except Exception as e:
            logger.error(f"❌ Failed during validation execution: {e}", exc_info=True)
            sys.exit(1)


def parse_args() -> argparse.Namespace:
    """Parses command line flags for evaluation."""
    project_root = Path(__file__).resolve().parent.parent
    default_weights = project_root / "runs" / "train" / "weights" / "best.pt"
    default_yaml = project_root / "dataset" / "dataset.yaml"

    parser = argparse.ArgumentParser(description="ForestGuard-AI: YOLOv11 Evaluation Script")
    parser.add_argument("--weights", type=str, default=str(default_weights), help="Path to best.pt weights file")
    parser.add_argument("--data", type=str, default=str(default_yaml), help="Path to dataset.yaml configuration file")
    parser.add_argument("--split", type=str, default="test", choices=["test", "val", "train"], help="Dataset split to evaluate")
    parser.add_argument("--imgsz", type=int, default=640, help="Image resolution")
    parser.add_argument("--batch", type=int, default=16, help="Batch size for evaluation")
    parser.add_argument("--device", type=str, default="auto", help="Device to evaluate on ('auto', 'cuda', 'cpu')")
    parser.add_argument("--project", type=str, default="runs", help="Output directory")
    parser.add_argument("--name", type=str, default="val", help="Output subdirectory name")

    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()

    weights_p = Path(args.weights)
    data_p = Path(args.data)

    evaluator = ForestGuardEvaluator(
        weights_path=weights_p,
        data_yaml=data_p,
        split=args.split,
        device=args.device
    )

    evaluator.evaluate(
        imgsz=args.imgsz,
        batch=args.batch,
        project=args.project,
        name=args.name
    )
