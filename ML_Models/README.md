# 🔥 ML_Models: Wildfire Benchmark Datasets & Detection Pipelines

This directory contains research benchmark datasets, YOLO annotations, false-positive suppression imagery, and deep learning training pipelines supporting the research paper: **"AI-Based Forest Fire Detection System with Carbon Footprint Impact Analysis"**.

---

## 📂 Subdirectories & Datasets Overview

| Directory | Format / Type | Description & Purpose |
| :--- | :--- | :--- |
| **[`ForestGuard-AI/`](ForestGuard-AI/)** | PyTorch / YOLOv11 | End-to-end YOLOv11 training, validation, export (ONNX/TensorRT), and multi-stream inference pipeline with CUDA acceleration. |
| **[`bowfire/`](bowfire/)** | PNG Optical Frames | **BoWFire (Bag of Words for Fire)** benchmark image set comprising fire and complex non-fire scenarios (sunlight, autumn foliage). |
| **[`fire-dataset/`](fire-dataset/)** | Image Classification | Curated fire and smoke image samples for binary classification and CNN feature extraction. |
| **[`forest fire.v10-v3-advanced-augmentation.yolov11/`](forest%20fire.v10-v3-advanced-augmentation.yolov11/)** | YOLOv11 Annotations | Roboflow dataset augmented with extreme brightness, mosaic, blur, and atmospheric haze variations to train robust edge detectors. |
| **[`Forest Fire.v8i.yolov11/`](Forest%20Fire.v8i.yolov11/)** | YOLOv11 Annotations | Bounding box annotated aerial and ground-level forest fire detection dataset for YOLOv11. |
| **[`no fire images/`](no%20fire%20images/)** | Negative Control | High-difficulty negative control images containing red trucks, sunsets, dust clouds, and autumn leaves used for false-positive suppression testing. |
| **[`Flame/`](Flame/)** | Deep Learning Schema | Reference architecture from the **FLAME (Frames and Large-scale Aerial Fire Dataset)** benchmark with Xception model graph schema. |

---

## 🌲 ForestGuard-AI Pipeline

The `ForestGuard-AI` sub-pipeline provides automated scripts for training and exporting custom YOLOv11 fire detectors:

```bash
# Navigate to the ForestGuard-AI directory
cd ML_Models/ForestGuard-AI

# Install dependencies
pip install -r requirements.txt

# Run automated training
python scripts/train.py

# Evaluate model metrics (mAP50, Precision, Recall)
python scripts/validate.py

# Run real-time inference on an image or stream
python scripts/predict.py --source test_image.jpg --weights runs/train/weights/best.pt
```

---

## 🛰️ FLAME Dataset Integration

The FLAME dataset (*Frames and Large-scale Aerial Fire Dataset*) provides UAV-captured video frames from controlled burns in Northern Arizona ponderosa pine forests:
- **Paper**: IEEE Access / IEEE Dataport
- **Architecture**: `Xception_saved_model.json` defines the Keras/TensorFlow convolutional graph.
- For complete raw dataset access (48,000+ uncompressed frames), refer to the official [IEEE Dataport FLAME Repository](https://ieee-dataport.org/open-access/flame-dataset-aerial-imagery-pile-burn).
