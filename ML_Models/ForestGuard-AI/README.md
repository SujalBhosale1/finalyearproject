# 🌲 ForestGuard-AI: AI-Based Forest Fire Detection Pipeline

[![Python 3.11+](https://img.shields.io/badge/python-3.11+-blue.svg)](https://www.python.org/downloads/)
[![Ultralytics YOLOv11](https://img.shields.io/badge/Ultralytics-YOLOv11-orange.svg)](https://github.com/ultralytics/ultralytics)
[![PyTorch CUDA](https://img.shields.io/badge/PyTorch-CUDA%20Supported-green.svg)](https://pytorch.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

ForestGuard-AI is an end-to-end computer vision pipeline for real-time forest fire detection using **Ultralytics YOLOv11** and the **BoWFire dataset**. The pipeline provides automated GPU acceleration, custom epoch metric callbacks, test set evaluation, multi-input inference engine, model export (ONNX, TorchScript, TensorRT), and seamless production integration with FastAPI backends.

---

## 📂 Project Architecture

```
ForestGuard-AI/
├── dataset/
│   ├── images/
│   │   ├── train/            # 80% Training images
│   │   ├── val/              # 10% Validation images
│   │   └── test/             # 10% Testing images
│   ├── labels/
│   │   ├── train/            # YOLO format .txt annotations (class_id center_x center_y width height)
│   │   ├── val/
│   │   └── test/
│   └── dataset.yaml          # Class mapping & dataset configuration file
├── scripts/
│   ├── train.py              # YOLOv11 training pipeline with CUDA autodetect & callbacks
│   ├── validate.py           # Evaluation script for evaluating best.pt on test split
│   ├── predict.py            # Real-time inference engine (Image, Video, Stream, FastAPI)
│   ├── export.py             # Exporter to ONNX, TorchScript, TensorRT
│   └── prepare_dataset.py    # Utility script to structure & split raw datasets
├── models/                   # Directory for storing saved checkpoints
├── runs/                     # Training metrics, plots, confusion matrices, weights
├── requirements.txt          # Python dependencies
└── README.md                 # Complete documentation & usage guide
```

---

## ⚙️ Requirements & Installation

### 1. Prerequisites
- **Python**: Version 3.11 or higher
- **GPU (Optional but Recommended)**: NVIDIA GPU with CUDA 11.8 / 12.1+ drivers

### 2. Environment Setup

```bash
# Clone or navigate to the project directory
cd ForestGuard-AI

# Create a Python virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install --upgrade pip
pip install -r requirements.txt
```

---

## 📊 Dataset Setup & Structure

### 1. Standard Dataset Folder Format

The dataset directory must follow standard YOLO format:

```yaml
# dataset/dataset.yaml
path: ../dataset
train: images/train
val: images/val
test: images/test

nc: 1
names:
  0: Fire
```

### 2. Automated Dataset Preparation

If you have raw dataset images (such as the BoWFire dataset), run the included preparation script to automatically create train/val/test splits (80/10/10) and folder structures:

```bash
# Prepare dataset from raw images folder
python scripts/prepare_dataset.py --source ../bowfire --target dataset --train-ratio 0.8 --val-ratio 0.1 --test-ratio 0.1
```

---

## 🚀 Model Training (`train.py`)

The training pipeline uses `yolo11n.pt` (YOLOv11 Nano) as the default model architecture. It features automatic CUDA detection, mixed-precision training (AMP), early stopping, and custom epoch metric logging.

### Basic Training Command:

```bash
python scripts/train.py
```

### Advanced Training Command with Options:

```bash
python scripts/train.py \
    --model yolo11n.pt \
    --data dataset/dataset.yaml \
    --epochs 100 \
    --batch 16 \
    --imgsz 640 \
    --workers 8 \
    --patience 50 \
    --device auto \
    --name train_exp1
```

### Resume Interrupted Training:

```bash
python scripts/train.py --resume --name train_exp1
```

### Training Console Output Example:
During training, the custom callback logs structured metrics at every epoch end:

```
2026-08-08 00:25:10 | INFO     | 📊 [Epoch 042/100] Loss: 0.8421 (Box:0.312, Cls:0.320, DFL:0.210) | P: 0.9240 | R: 0.8910 | mAP50: 0.9412 | mAP50-95: 0.7245 | LR: 0.002450
```

Saved artifacts in `runs/train/train_exp1/`:
- `weights/best.pt`: Top-performing model checkpoint
- `weights/last.pt`: Most recent epoch model checkpoint
- `results.png`: Epoch loss, precision, recall, mAP curves
- `confusion_matrix.png`: Normalized confusion matrix
- `PR_curve.png`: Precision-Recall curve graph

---

## 📈 Model Evaluation & Validation (`validate.py`)

Evaluate the trained `best.pt` checkpoint on the **test dataset split** to obtain final accuracy & latency metrics.

```bash
python scripts/validate.py --weights runs/train/weights/best.pt --split test --imgsz 640
```

### Evaluation Output Metrics:
- **Precision (P)**
- **Recall (R)**
- **mAP@50**
- **mAP@50:95**
- **Inference Speed**: Preprocessing, Inference, and Postprocessing latency (ms/image) and total FPS throughput.

---

## 🔍 Prediction & Inference Engine (`predict.py`)

`predict.py` provides a high-performance inference engine for single images, directories, video files, and live webcam feeds.

### 1. Single Image Detection

```bash
python scripts/predict.py --weights runs/train/weights/best.pt --source dataset/images/test/fire001.png
```

### 2. Batch Image Directory Processing

```bash
python scripts/predict.py --weights runs/train/weights/best.pt --source dataset/images/test/ --out-dir runs/predict
```

### 3. Video File Detection

```bash
python scripts/predict.py --weights runs/train/weights/best.pt --source sample_forest_video.mp4
```

### 4. Real-Time Live Webcam Stream

```bash
python scripts/predict.py --weights runs/train/weights/best.pt --source 0 --conf 0.35
```

---

## 🌐 Production Backend Integration (FastAPI)

The `FireDetector` class in `scripts/predict.py` is modular and production-ready for FastAPI microservices.

### FastAPI Microservice Example (`app.py`):

```python
from fastapi import FastAPI, UploadFile, File
from scripts.predict import FireDetector

app = FastAPI(title="ForestGuard-AI API", version="1.0.0")

# Initialize detector model once at startup
detector = FireDetector(weights_path="runs/train/weights/best.pt", conf_threshold=0.30)

@app.post("/api/v1/detect-fire")
async def detect_fire_endpoint(file: UploadFile = File(...)):
    image_bytes = await file.read()
    results = detector.predict_bytes(image_bytes)
    return results
```

---

## 🛠️ Model Export (`export.py`)

Export trained `.pt` checkpoints to production deployment runtimes:

### 1. Export to ONNX (Cross-platform CPU/GPU & FastAPI)

```bash
python scripts/export.py --weights runs/train/weights/best.pt --format onnx --dynamic
```

### 2. Export to TorchScript (PyTorch Mobile / C++ Runtimes)

```bash
python scripts/export.py --weights runs/train/weights/best.pt --format torchscript
```

### 3. Export to TensorRT Engine (NVIDIA GPU Hardware Acceleration)

```bash
python scripts/export.py --weights runs/train/weights/best.pt --format engine --half
```

---

## ❓ Troubleshooting & FAQs

| Issue / Symptom | Possible Cause | Recommended Solution |
| :--- | :--- | :--- |
| `FileNotFoundError: dataset.yaml not found` | Dataset YAML path is wrong or missing. | Ensure `dataset/dataset.yaml` exists or run `python scripts/prepare_dataset.py`. |
| `CUDA out of memory (OOM)` | Batch size is too large for GPU VRAM. | Reduce batch size in training: `--batch 8` or `--batch 4`. |
| `RuntimeError: DataLoader worker process killed` | Windows multiprocessing issue with high `--workers`. | The script automatically adjusts workers to 4 on Windows. Set `--workers 2` or `0` if issues persist. |
| `CUDA is NOT available warning` | PyTorch installed without CUDA support or missing NVIDIA drivers. | Reinstall PyTorch CUDA wheel: `pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121`. |
| `TensorRT export failed` | Attempting `.engine` export on CPU environment. | TensorRT requires an NVIDIA GPU and CUDA environment. Use `--format onnx` on CPU machines. |

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.
