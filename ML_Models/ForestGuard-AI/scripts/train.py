#!/usr/bin/env python3
"""
ForestGuard-AI: YOLOv11 Training Pipeline
=========================================
Trains a YOLOv11 nano model on the BoWFire / Forest Fire dataset with:
- Automatic CUDA detection and hardware diagnostics
- Early stopping, AMP (Mixed Precision), auto-checkpoint saving
- Dynamic dataset verification & custom metrics epoch logger callback
- Resume training support
"""

import sys
import os
import yaml
import logging
import argparse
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
logger = logging.getLogger("ForestGuard-Train")


def check_cuda_environment() -> str:
    """
    Detects hardware capabilities and returns appropriate PyTorch target device.

    Returns:
        str: 'cuda' or '0' if CUDA GPU is available, else 'cpu'.
    """
    logger.info("Checking hardware acceleration capabilities...")
    if torch.cuda.is_available():
        gpu_count = torch.cuda.device_count()
        gpu_name = torch.cuda.get_device_name(0)
        vram_gb = torch.cuda.get_device_properties(0).total_memory / (1024 ** 3)
        logger.info(f"✅ CUDA Available! GPU Count: {gpu_count}")
        logger.info(f"   Device 0: {gpu_name} ({vram_gb:.2f} GB VRAM)")
        logger.info(f"   CUDA Version: {torch.version.cuda}")
        return "cuda"
    else:
        logger.warning("⚠️  CUDA is NOT available. Falling back to CPU. Training will be slower.")
        return "cpu"


def validate_dataset_config(yaml_path: Path) -> Dict[str, Any]:
    """
    Validates dataset.yaml structure, paths, and existence of label/image files.

    Args:
        yaml_path (Path): Path to dataset.yaml file.

    Returns:
        Dict[str, Any]: Parsed configuration dictionary.

    Raises:
        FileNotFoundError: If yaml or image directories are missing.
        ValueError: If yaml contents are malformed.
    """
    if not yaml_path.exists():
        raise FileNotFoundError(
            f"❌ Dataset YAML file not found at '{yaml_path.resolve()}'. "
            "Please run 'python scripts/prepare_dataset.py' first."
        )

    try:
        with open(yaml_path, "r", encoding="utf-8") as f:
            config = yaml.safe_load(f)
    except Exception as e:
        raise ValueError(f"❌ Failed to parse dataset YAML file '{yaml_path}': {e}")

    # Validate essential keys
    required_keys = ["path", "train", "val", "nc", "names"]
    for key in required_keys:
        if key not in config:
            raise ValueError(f"❌ Malformed dataset.yaml: Missing required key '{key}'")

    base_path = Path(config["path"])
    if not base_path.is_absolute():
        base_path = (yaml_path.parent / base_path).resolve()

    train_img_dir = base_path / config["train"]
    val_img_dir = base_path / config["val"]

    logger.info(f"🔍 Validating Dataset Paths:")
    logger.info(f"   Dataset Root : {base_path}")
    logger.info(f"   Train Images : {train_img_dir}")
    logger.info(f"   Val Images   : {val_img_dir}")

    # Check image directories exist and contain files
    if not train_img_dir.exists():
        logger.warning(f"⚠️  Train image directory '{train_img_dir}' does not exist yet.")
    else:
        num_train = len(list(train_img_dir.glob("*.*")))
        logger.info(f"   Train Image Count: {num_train}")

    if not val_img_dir.exists():
        logger.warning(f"⚠️  Val image directory '{val_img_dir}' does not exist yet.")
    else:
        num_val = len(list(val_img_dir.glob("*.*")))
        logger.info(f"   Val Image Count  : {num_val}")

    return config


def register_training_callbacks(model: YOLO) -> None:
    """
    Attaches custom callbacks to the Ultralytics YOLO trainer to print
    formatted metrics (Epoch, Loss, Precision, Recall, mAP50, mAP50-95, LR)
    to stdout after each epoch.

    Args:
        model (YOLO): The YOLO model instance.
    """
    def on_fit_epoch_end(trainer):
        """Callback executed at the end of each training epoch."""
        epoch = trainer.epoch + 1
        total_epochs = trainer.epochs

        # Extract loss components
        loss_items = trainer.loss_items if hasattr(trainer, "loss_items") else None
        box_loss = loss_items[0].item() if loss_items is not None and len(loss_items) > 0 else 0.0
        cls_loss = loss_items[1].item() if loss_items is not None and len(loss_items) > 1 else 0.0
        dfl_loss = loss_items[2].item() if loss_items is not None and len(loss_items) > 2 else 0.0
        total_loss = box_loss + cls_loss + dfl_loss

        # Extract evaluation metrics (from validation phase of epoch)
        metrics = trainer.metrics if hasattr(trainer, "metrics") else {}
        precision = metrics.get("metrics/precision(B)", 0.0)
        recall = metrics.get("metrics/recall(B)", 0.0)
        map50 = metrics.get("metrics/mAP50(B)", 0.0)
        map50_95 = metrics.get("metrics/mAP50-95(B)", 0.0)

        # Extract learning rate
        lr = trainer.optimizer.param_groups[0]["lr"] if hasattr(trainer, "optimizer") else 0.0

        # Print structured epoch summary line
        logger.info(
            f"📊 [Epoch {epoch:03d}/{total_epochs:03d}] "
            f"Loss: {total_loss:.4f} (Box:{box_loss:.3f}, Cls:{cls_loss:.3f}, DFL:{dfl_loss:.3f}) | "
            f"P: {precision:.4f} | R: {recall:.4f} | "
            f"mAP50: {map50:.4f} | mAP50-95: {map50_95:.4f} | "
            f"LR: {lr:.6f}"
        )

    model.add_callback("on_fit_epoch_end", on_fit_epoch_end)


class ForestGuardTrainer:
    """
    Encapsulates YOLOv11 training pipeline for Forest Fire Detection.
    """

    def __init__(self, config_args: argparse.Namespace):
        """
        Initializes trainer with CLI configuration arguments.

        Args:
            config_args (argparse.Namespace): Command line arguments.
        """
        self.args = config_args
        self.project_root = Path(__file__).resolve().parent.parent
        self.dataset_yaml = Path(self.args.data)
        if not self.dataset_yaml.is_absolute():
            self.dataset_yaml = self.project_root / self.args.data

        self.runs_dir = Path(self.args.project)
        if not self.runs_dir.is_absolute():
            self.runs_dir = self.project_root / self.args.project

        # Detect GPU device
        self.device = check_cuda_environment() if self.args.device == "auto" else self.args.device

        # Validate dataset.yaml
        validate_dataset_config(self.dataset_yaml)

    def train(self) -> Any:
        """
        Executes the YOLOv11 training workflow.

        Returns:
            Any: Training results summary from Ultralytics API.
        """
        logger.info(f"🚀 Initializing YOLOv11 model: '{self.args.model}'")
        
        # Load pre-trained model checkpoint or model definition
        model = YOLO(self.args.model)

        # Register custom formatted logger callback
        register_training_callbacks(model)

        # Adjust worker count safety for Windows
        workers = self.args.workers
        if sys.platform.startswith("win") and workers > 4:
            logger.info(f"ℹ️  Adjusting workers from {workers} to 4 for Windows OS stability.")
            workers = 4

        logger.info("🔥 Starting Training Hyperparameters:")
        logger.info(f"   Model Weights   : {self.args.model}")
        logger.info(f"   Dataset YAML    : {self.dataset_yaml}")
        logger.info(f"   Image Size      : {self.args.imgsz}")
        logger.info(f"   Epochs          : {self.args.epochs}")
        logger.info(f"   Batch Size      : {self.args.batch}")
        logger.info(f"   Workers         : {workers}")
        logger.info(f"   Mixed Precision : {self.args.amp}")
        logger.info(f"   Early Stop      : patience={self.args.patience}")
        logger.info(f"   Save Location   : {self.runs_dir / self.args.name}")
        logger.info(f"   Resume Training : {self.args.resume}")

        try:
            results = model.train(
                data=str(self.dataset_yaml.resolve()),
                epochs=self.args.epochs,
                imgsz=self.args.imgsz,
                batch=self.args.batch,
                workers=workers,
                device=self.device,
                amp=self.args.amp,
                patience=self.args.patience,
                save=True,
                project=str(self.runs_dir.resolve()),
                name=self.args.name,
                exist_ok=True,
                resume=self.args.resume,
                plots=True,
                verbose=True
            )

            best_weights = self.runs_dir / self.args.name / "weights" / "best.pt"
            logger.info("🎉 Training Completed Successfully!")
            logger.info(f"🏆 Best model checkpoint saved to: {best_weights.resolve()}")
            logger.info(f"📊 Training graphs and metrics saved to: {(self.runs_dir / self.args.name).resolve()}")

            return results

        except Exception as e:
            logger.error(f"❌ Error encountered during model training: {e}", exc_info=True)
            sys.exit(1)


def parse_args() -> argparse.Namespace:
    """Parses command-line arguments for training."""
    parser = argparse.ArgumentParser(description="ForestGuard-AI: YOLOv11 Training Script")
    parser.add_argument("--model", type=str, default="yolo11n.pt", help="Pretrained YOLOv11 model (e.g. yolo11n.pt, yolo11s.pt)")
    parser.add_argument("--data", type=str, default="dataset/dataset.yaml", help="Path to dataset.yaml")
    parser.add_argument("--epochs", type=int, default=100, help="Number of training epochs")
    parser.add_argument("--batch", type=int, default=16, help="Batch size")
    parser.add_argument("--imgsz", type=int, default=640, help="Target image size (pixels)")
    parser.add_argument("--workers", type=int, default=8, help="DataLoader worker threads")
    parser.add_argument("--device", type=str, default="auto", help="Device to run on (e.g. 'auto', '0', 'cpu')")
    parser.add_argument("--amp", action="store_true", default=True, help="Enable Automatic Mixed Precision (FP16)")
    parser.add_argument("--patience", type=int, default=50, help="Early stopping patience (epochs without improvement)")
    parser.add_argument("--project", type=str, default="runs", help="Save results to project directory")
    parser.add_argument("--name", type=str, default="train", help="Save results to project/name directory")
    parser.add_argument("--resume", action="store_true", default=False, help="Resume training from last checkpoint")
    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()
    trainer = ForestGuardTrainer(args)
    trainer.train()
