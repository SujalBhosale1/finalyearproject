#!/usr/bin/env python3
"""
Dataset Helper & Preprocessing Utility for ForestGuard-AI.
Creates standard YOLO folder structures and splits raw dataset into Train / Val / Test.
"""

import os
import shutil
import random
import logging
from pathlib import Path
from typing import List, Tuple

# Set up logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

SPLITS: List[str] = ["train", "val", "test"]


def setup_dataset_directories(base_dir: Path) -> Tuple[Path, Path]:
    """
    Creates standard YOLO dataset directory hierarchy:
    base_dir/
      ├── images/ (train, val, test)
      └── labels/ (train, val, test)

    Args:
        base_dir (Path): Base path to the dataset directory.

    Returns:
        Tuple[Path, Path]: Path objects for images_dir and labels_dir.
    """
    images_dir = base_dir / "images"
    labels_dir = base_dir / "labels"

    for split in SPLITS:
        (images_dir / split).mkdir(parents=True, exist_ok=True)
        (labels_dir / split).mkdir(parents=True, exist_ok=True)

    logger.info(f"Directory structure initialized at: {base_dir.resolve()}")
    return images_dir, labels_dir


def split_raw_images(
    source_dir: Path,
    target_dataset_dir: Path,
    train_ratio: float = 0.8,
    val_ratio: float = 0.1,
    test_ratio: float = 0.1,
    seed: int = 42
) -> None:
    """
    Splits raw image files from source_dir into YOLO train/val/test structure.
    Also checks for matching .txt label files in source_dir if available.

    Args:
        source_dir (Path): Source directory containing raw images (e.g. bowfire).
        target_dataset_dir (Path): Target dataset directory.
        train_ratio (float): Fraction of images for training.
        val_ratio (float): Fraction of images for validation.
        test_ratio (float): Fraction of images for testing.
        seed (int): Random seed for reproducible splits.
    """
    if not source_dir.exists():
        logger.error(f"Source directory '{source_dir}' does not exist.")
        return

    assert abs((train_ratio + val_ratio + test_ratio) - 1.0) < 1e-5, "Ratios must sum to 1.0"

    images_dir, labels_dir = setup_dataset_directories(target_dataset_dir)

    valid_exts = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}
    image_files = [f for f in source_dir.iterdir() if f.suffix.lower() in valid_exts]

    if not image_files:
        logger.warning(f"No image files found in '{source_dir}'.")
        return

    random.seed(seed)
    random.shuffle(image_files)

    total_count = len(image_files)
    train_end = int(total_count * train_ratio)
    val_end = train_end + int(total_count * val_ratio)

    splits_map = {
        "train": image_files[:train_end],
        "val": image_files[train_end:val_end],
        "test": image_files[val_end:]
    }

    logger.info(f"Processing {total_count} images: Train={len(splits_map['train'])}, Val={len(splits_map['val'])}, Test={len(splits_map['test'])}")

    for split_name, files in splits_map.items():
        for img_path in files:
            # Copy Image
            dest_img = images_dir / split_name / img_path.name
            shutil.copy2(img_path, dest_img)

            # Check for corresponding label file (.txt)
            label_file = img_path.with_suffix(".txt")
            dest_lbl = labels_dir / split_name / label_file.name

            if label_file.exists():
                shutil.copy2(label_file, dest_lbl)
            else:
                # If no label file exists (e.g. negative samples or unannotated), create empty label file
                dest_lbl.touch()

    logger.info("Dataset split and organization successfully completed!")


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="ForestGuard-AI Dataset Setup Utility")
    parser.add_argument("--source", type=str, default="../bowfire", help="Path to raw image dataset directory")
    parser.add_argument("--target", type=str, default="dataset", help="Target dataset directory")
    parser.add_argument("--train-ratio", type=float, default=0.8, help="Train split ratio")
    parser.add_argument("--val-ratio", type=float, default=0.1, help="Validation split ratio")
    parser.add_argument("--test-ratio", type=float, default=0.1, help="Test split ratio")

    args = parser.parse_args()

    project_root = Path(__file__).resolve().parent.parent
    src_path = Path(args.source)
    if not src_path.is_absolute():
        src_path = project_root / args.source

    tgt_path = Path(args.target)
    if not tgt_path.is_absolute():
        tgt_path = project_root / args.target

    if src_path.exists():
        split_raw_images(src_path, tgt_path, args.train_ratio, args.val_ratio, args.test_ratio)
    else:
        setup_dataset_directories(tgt_path)
        logger.info(f"Created empty dataset structure at: {tgt_path}")
