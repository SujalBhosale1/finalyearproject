#!/usr/bin/env python3
"""
ForestGuard-AI: Model Export Engine
===================================
Exports trained YOLOv11 PyTorch model checkpoints (.pt) to optimized production formats:
- ONNX (.onnx) for cross-platform CPU/GPU inference & FastAPI deployment
- TorchScript (.torchscript) for C++ / PyTorch mobile runtimes
- TensorRT (.engine) for high-performance NVIDIA GPU hardware acceleration
"""

import sys
import os
import argparse
import logging
from pathlib import Path
from typing import Optional, List, Dict, Any

import torch
from ultralytics import YOLO

# Configure structured logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger("ForestGuard-Export")

SUPPORTED_FORMATS = ["onnx", "torchscript", "engine"]


class ForestGuardExporter:
    """
    Manages export and optimization of YOLOv11 models to production runtimes.
    """

    def __init__(self, weights_path: Path):
        """
        Initializes exporter with model checkpoint path.

        Args:
            weights_path (Path): Path to PyTorch model weights (.pt).
        """
        self.weights_path = Path(weights_path)
        if not self.weights_path.exists():
            raise FileNotFoundError(
                f"❌ Weights checkpoint not found at '{self.weights_path.resolve()}'. "
                "Ensure model training has completed or provide valid path."
            )

        logger.info(f"📦 Loading PyTorch model checkpoint: {self.weights_path.resolve()}")
        self.model = YOLO(str(self.weights_path))

    def export(
        self,
        format_type: str = "onnx",
        imgsz: int = 640,
        dynamic: bool = True,
        half: bool = False,
        opset: int = 17,
        device: str = "auto"
    ) -> Path:
        """
        Exports the loaded PyTorch model to the requested format.

        Args:
            format_type (str): Target export format ('onnx', 'torchscript', 'engine').
            imgsz (int): Export input resolution.
            dynamic (bool): Enable dynamic batch size & dynamic image shapes.
            half (bool): Enable FP16 half precision quantization.
            opset (int): ONNX opset version.
            device (str): Device to use during conversion.

        Returns:
            Path: Path to exported model file.
        """
        format_clean = format_type.lower()

        if format_clean not in SUPPORTED_FORMATS:
            raise ValueError(f"❌ Unsupported export format '{format_type}'. Supported: {SUPPORTED_FORMATS}")

        # Check TensorRT CUDA dependency
        if format_clean == "engine":
            if not torch.cuda.is_available():
                logger.error("❌ TensorRT (.engine) export requires an active NVIDIA GPU with CUDA installed.")
                raise RuntimeError("CUDA is unavailable. Cannot build TensorRT engine on CPU.")
            logger.info("⚡ CUDA detected! Proceeding with TensorRT engine compilation...")

        target_device = "cuda" if (device == "cuda" or (device == "auto" and torch.cuda.is_available())) else "cpu"

        logger.info(f"🚀 Exporting Model to Target Format: '{format_clean.upper()}'")
        logger.info(f"   Input Image Size : {imgsz}x{imgsz}")
        logger.info(f"   Dynamic Shapes   : {dynamic}")
        logger.info(f"   FP16 Half-Prec   : {half}")
        logger.info(f"   Export Device    : {target_device}")

        try:
            # Execute Ultralytics export pipeline
            exported_file_path = self.model.export(
                format=format_clean,
                imgsz=imgsz,
                dynamic=dynamic,
                half=half,
                opset=opset,
                device=target_device,
                verbose=True
            )

            exported_path = Path(exported_file_path)
            logger.info("=" * 65)
            logger.info("🎉 MODEL EXPORT COMPLETED SUCCESSFULLY!")
            logger.info(f"📁 Exported Artifact Path : {exported_path.resolve()}")
            if exported_path.exists():
                size_mb = exported_path.stat().st_size / (1024 * 1024)
                logger.info(f"📊 Model File Size        : {size_mb:.2f} MB")
            logger.info("=" * 65)

            # Verification step: Load exported model with Ultralytics
            self._verify_exported_model(exported_path)

            return exported_path

        except Exception as e:
            logger.error(f"❌ Failed to export model to format '{format_clean}': {e}", exc_info=True)
            sys.exit(1)

    def _verify_exported_model(self, exported_path: Path) -> None:
        """
        Loads the exported artifact to confirm structural validity.

        Args:
            exported_path (Path): Path to exported file.
        """
        try:
            logger.info(f"🧪 Verifying exported model artifact...")
            verification_model = YOLO(str(exported_path))
            logger.info(f"✅ Model verification check passed for '{exported_path.name}'.")
        except Exception as e:
            logger.warning(f"⚠️  Verification load check notice: {e}")


def parse_args() -> argparse.Namespace:
    """Parses CLI options for exporting models."""
    project_root = Path(__file__).resolve().parent.parent
    default_weights = project_root / "runs" / "train" / "weights" / "best.pt"

    parser = argparse.ArgumentParser(description="ForestGuard-AI Model Export Utility")
    parser.add_argument("--weights", type=str, default=str(default_weights), help="Path to best.pt weights file")
    parser.add_argument("--format", type=str, default="onnx", choices=SUPPORTED_FORMATS, help="Target export format")
    parser.add_argument("--imgsz", type=int, default=640, help="Image resolution for export")
    parser.add_argument("--dynamic", action="store_true", default=True, help="Enable dynamic batch sizes and dimensions")
    parser.add_argument("--half", action="store_true", default=False, help="Enable FP16 half-precision export")
    parser.add_argument("--opset", type=int, default=17, help="ONNX opset version")
    parser.add_argument("--device", type=str, default="auto", help="Conversion device ('auto', 'cuda', 'cpu')")

    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()

    exporter = ForestGuardExporter(weights_path=Path(args.weights))
    exporter.export(
        format_type=args.format,
        imgsz=args.imgsz,
        dynamic=args.dynamic,
        half=args.half,
        opset=args.opset,
        device=args.device
    )
