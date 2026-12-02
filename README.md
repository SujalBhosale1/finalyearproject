<div align="center">

# 🌲 AI-Based Forest Fire Detection System with Carbon Footprint Impact Analysis
### *Autonomous Edge-Vision Detection, Multi-Modal Sensor Fusion, Live NASA Satellite Telemetry, and Biome-Aware Atmospheric $\text{CO}_2$ Quantification*

[![Python](https://img.shields.io/badge/Python-3.10%20%7C%203.11%20%7C%203.12-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![PyTorch GPU](https://img.shields.io/badge/PyTorch-2.6.0%2Bcu124-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org/)
[![NVIDIA CUDA](https://img.shields.io/badge/NVIDIA%20RTX%204050-CUDA%2012.4-76B900?style=for-the-badge&logo=nvidia&logoColor=white)](https://developer.nvidia.com/cuda-toolkit)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React%2018-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![NASA FIRMS](https://img.shields.io/badge/NASA-FIRMS%20Live%20Satellite-0052cc?style=for-the-badge&logo=nasa&logoColor=white)](https://firms.modaps.eosdis.nasa.gov/)
[![Open-Meteo](https://img.shields.io/badge/Open--Meteo-Live%20Weather-orange?style=for-the-badge&logo=weather&logoColor=white)](https://open-meteo.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
[![Tests Passing](https://img.shields.io/badge/Tests-14%2F14%20Passing-brightgreen?style=for-the-badge&logo=pytest&logoColor=white)]()

<br/>

**Published Research Paper Implementation & Engineering Capstone Project**  
*Presented at ICAI4SG: International Conference on Artificial Intelligence for Social Good*  
📄 **[Read Published Research Paper (ICAI4SG-40.pdf)](ICAI4SG_Research%20Paper-40.pdf)**  
📄 **[Read Implementation IEEE Paper (Forest_Fire_IEEE_Paper_Final_26_.pdf)](Forest_Fire_IEEE_Paper_Final_26_.pdf)**  
📑 **[View Single-Page Project Report Appendices (PDF)](Project_Report_Appendices.pdf)** | **[Markdown Source](Project_Report_Appendices.md)**

</div>

---

## 👥 Authors & Academic Affiliation

**Department of Computer Science and Business Systems**  
**JSPM's Rajarshi Shahu College of Engineering, Pune, Maharashtra, India**

| Author | Role | Email |
| :--- | :--- | :--- |
| **Prof. Kavita Patil** | Faculty Guide & Supervisor | `kmpatil_csbs@jspmrscoe.edu.in` |
| **Sujal Bhosale** | Core Architecture, ML Training & Satellite Integration | `sujalbhosale.sb@gmail.com` |
| **Gaurav Gavhane** | Pipeline & Cloud Engineering | `gavhanegs18@gmail.com` |
| **Amar Khatal** | Frontend, GIS Mapping & UI/UX Systems | `amarkhatal2005@gmail.com` |
| **Vedashri Giri** | Research, Carbon Formulation & Data Analytics | `girivedashri2015@gmail.com` |

---

## 📑 Executive Summary

Wildfires destroy tens of millions of hectares of forest annually, annihilating delicate ecosystems, threatening human settlements, and releasing gigatons of stored carbon into the atmosphere. While contemporary computer vision models (such as standalone CNNs and standard YOLO detectors) achieve high visual detection accuracy (>93%), **existing systems stop at detection alone**. They fail to answer the most critical ecological question: **What is the quantified environmental cost and atmospheric $\text{CO}_2$ release of the wildfire?**

Furthermore, practical edge deployment on Unmanned Aerial Vehicles (UAVs) faces severe challenges:
1. High computational overhead of heavy vision models on low-power drone hardware.
2. High false-alarm rates triggered by sun reflections, red/yellow vehicles, dust plumes, and autumn foliage.
3. Severe geographical bias when models trained on temperate or Mediterranean biomes fail in tropical dry reserves.
4. Absence of severity-ranked reporting protocols to prioritize firefighter dispatch.

### 🌟 Project Contribution
This repository delivers a **5-stage end-to-end operational platform** bridging:
- **Custom-Trained Edge Detection (`yolo11n_fire.pt`)**: Fine-tuned **YOLO11n** active model (`0.5025` Precision, `0.3932` mAP@0.5, `0.4434` F1, `7.73 ms` inf / `10.81 ms` e2e on **NVIDIA GeForce RTX 4050 Laptop GPU** CUDA 12.4) benchmarked head-to-head against **YOLOv8n** (`yolov8n_fire.pt`) on 2,892 training / 208 held-out test images across 5 wildfire/smoke classes. Zero mock COCO fallbacks.
- **Explainable AI (XAI)**: Dual-stream bounding-box & flame-color saliency heatmaps for operator verification.
- **Live Spaceborne NASA FIRMS Ingestion**: Real-time satellite active thermal anomaly tracking using VIIRS NOAA-20/21 and MODIS sensors with live Fire Radiative Power (FRP) and per-hotspot carbon emissions.
- **Live Open-Meteo Ground Weather & Dynamic IoT Telemetry**: Real-time meteorological ingestion (Temperature, Relative Humidity, Wind Speed) coupled with the Canadian Fire Weather Index (FWI) / Fire Risk Index (FRI) calculation and interactive sliders.
- **Biome-Aware Carbon Footprint Quantification**: Rigorous calculation of greenhouse gas emissions ($\text{t CO}_2$) via **Equation (1)** using GPS-calibrated burn area and regional biomass density presets.
- **Automated Emergency Dispatch**: Severity-tiered notifications (Low, Medium, Critical) with automated SMS/Email agency alerting and certified PDF/JSON disaster incident audit reports.

---

## 🏗️ 5-Stage System Architecture

```mermaid
flowchart TD
    subgraph STAGE1["Stage 1: Multi-Source Data Acquisition"]
        UAV["🛰️ UAV Drone / Tower Cameras"] --> Preproc["Image Preprocessing & Normalization"]
        NASA["🛰️ NASA FIRMS Satellites<br/>(VIIRS NOAA-20/21, MODIS)"] --> SatAPI["Live Thermal Hotspots & FRP (MW)"]
        Meteo["🌤️ Open-Meteo API"] --> WeatherLive["Real-Time Ground Weather Feed"]
    end

    subgraph STAGE2["Stage 2: Vision & Explainable AI (XAI)"]
        Preproc --> YOLO["🔥 Active YOLO11n (yolo11n_fire.pt)<br/>(5 Classes: Large/Medium/Small Fire, Heavy/Low Smoke)"]
        Preproc --> GradCAM["🧠 Saliency Overlay Engine<br/>(Spatial Attention & Flame Mask)"]
        Preproc --> CNN["🚁 FLAME UAV Binary Classifier<br/>(fire_classifier.pt - Balanced 8k Train)"]
    end

    subgraph STAGE3["Stage 3: Multimodal Fusion & Dynamic FRI"]
        YOLO --> Fusion{"Multi-Modal Fusion Matrix"}
        GradCAM --> Fusion
        CNN --> Fusion
        WeatherLive --> Fusion
        IoT["🌡️ Dynamic IoT Sliders<br/>(Temp, Humidity, Wind, Biome)"] --> Fusion
        Fusion -- "Sensor Risk Corroborated" --> ValidatedFire["Confirmed Hazard Event"]
        Fusion -- "Discrepancy / Optical Glare" --> FP["False-Positive Suppressed"]
    end

    subgraph STAGE4["Stage 4: Carbon Engine & Severity Ranking"]
        ValidatedFire --> GPS["📍 GPS FOV Area Calibration (ha)"]
        SatAPI --> GPS
        GPS --> BiomeDB[("🌿 Biome Land-Cover Lookup<br/>(Tropical Dry, Rainforest, Boreal)")]
        BiomeDB --> Eq1["🧮 Equation (1) Stepwise Derivation<br/>Dry Matter ➔ Carbon ➔ CO2 Tonnes"]
        Eq1 --> Severity{"Severity Classifier<br/>Low / Medium / Critical"}
    end

    subgraph STAGE5["Stage 5: Alerting & GIS Command Center"]
        Severity --> AlertEngine["🚨 Multi-Channel Dispatch<br/>(SMS, Email, Agency Alert)"]
        Severity --> LeafletMap["🗺️ Interactive Leaflet GIS Map<br/>(Esri Spaceborne Imagery + Live NASA Hotspots)"]
        Severity --> Reports["📄 Certified Disaster Audit PDF/JSON"]
    end

    style STAGE1 fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#fff
    style STAGE2 fill:#1e1b4b,stroke:#818cf8,stroke-width:2px,color:#fff
    style STAGE3 fill:#14532d,stroke:#4ade80,stroke-width:2px,color:#fff
    style STAGE4 fill:#701a75,stroke:#f472b6,stroke-width:2px,color:#fff
    style STAGE5 fill:#450a0a,stroke:#f87171,stroke-width:2px,color:#fff
```

---

## 🤖 Deep Learning Models & Hardware Acceleration (Paper Table IV Benchmark)

### 1. Custom YOLO Wildfire Detection Baselines (`yolo11n_fire.pt` Active + `yolov8n_fire.pt`)
- **Training Acceleration**: NVIDIA GeForce RTX 4050 Laptop GPU (6GB VRAM, CUDA 12.4, PyTorch 2.6.0, Ultralytics 8.4.91).
- **Dataset**: Roboflow Forest Fire v10 (`2,892` Train / `204` Val / `208` Held-Out Test images, `609` test instances) across **5 classes**: `Heavy smoke`, `Large fire`, `Low smoke`, `Medium fire`, `Small fire`.
- **Hyperparameters**: `epochs = 50` with `EarlyStopping(patience=10)`, `batch = 16`, `imgsz = 640`.

| Model Variant (208-Image Test Split) | Params / FLOPs | Best Epoch | Precision | Recall | F1 | mAP@0.5 | mAP@0.5:0.95 | Latency *(inf / e2e)* | FPS *(inf / e2e)* |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Baseline A: YOLOv8n** (`yolov8n_fire.pt`) | 3.01M / 8.1G | 13 *(stopped 23)* | 0.3908 | **0.4300** | 0.4095 | 0.3734 | 0.1690 | **5.14 / 8.12 ms** | **194.7 / 123.1** |
| **Baseline B: YOLO11n** (`yolo11n_fire.pt`) ⭐ *Active* | **2.58M / 6.3G** | 22 *(stopped 32)* | **0.5025** | 0.3968 | **0.4434** | **0.3932** | **0.1798** | 7.73 / 10.81 ms | 129.3 / 92.5 |

* [`config.py`](AI-ForestFire-CarbonAnalysis/Backend/app/config.py) defaults to **`yolo11n_fire.pt`** due to its higher Precision (`+11.17%`), F1 (`0.4434`), and mAP@0.5 (`0.3932`, including `0.646` on `Small fire` and `0.503` on `Large fire`).

### 2. Balanced FLAME Aerial Drone Binary Classifier (`fire_classifier.pt`)
- **Dataset**: Aerial UAV drone frames from the FLAME dataset (`8,000` balanced training images: `4,000 Fire + 4,000 No_Fire`; `8,617` full held-out test images: `5,137 Fire + 3,480 No_Fire`).
- **Measured Performance**: **99.31%** balanced training accuracy (10 epochs); **58.05%** accuracy on the full cross-flight held-out test set (`Precision = 0.6605`, `Recall = 0.6097`, `TP = 3,132`, `FP = 1,610`, `TN = 1,870`, `FN = 2,005`), reflecting cross-flight domain shift between FLAME training and test flights.
- **Weights File**: `AI-ForestFire-CarbonAnalysis/ai-model/models/fire_classifier.pt` (`train_classifier.py` with stratified balanced sampling).

### 3. Visual Saliency Overlay (XAI)
- Combines YOLO bounding-box Gaussian spatial attention maps with HSV flame thermal color masks for operator interpretability (`ai-model/inference/gradcam.py`).

---

## 🛰️ Live NASA Satellite & Meteorological Feed

### Real-Time NASA FIRMS Integration
- **Sensors**: VIIRS (SNPP, NOAA-20, NOAA-21) and MODIS (Terra & Aqua).
- **Endpoint**: `/api/v1/satellite/live-hotspots`
- **Capabilities**:
  - Ingests active thermal anomalies with geographic bounding box filtering (South Asia / India: $[5.0^\circ\text{N}, 60.0^\circ\text{E}]$ to $[38.0^\circ\text{N}, 100.0^\circ\text{E}]$).
  - Dynamically derives per-hotspot Fire Radiative Power (FRP in Megawatts).
  - Computes instantaneous **Equation (1) $\text{CO}_2$ emissions** and passenger vehicle equivalents for every active hotspot.
  - Interactive Leaflet GIS mapping with high-resolution **Esri World Imagery**, pulsing heat-radius circles, and click-to-inspect popups.

### Open-Meteo Live Ground Weather Service
- **Endpoint**: `/api/v1/satellite/live-weather`
- **Capabilities**:
  - Ingests live ambient temperature, relative humidity, wind speed, and precipitation.
  - Calculates the **Canadian Fire Weather Index (FWI)** and converts it to a 0–100 **Fire Risk Index (FRI)**:
    $$\text{FRI} = \min\left(100, \max\left(0, 0.45 \times T_{\text{norm}} + 0.35 \times H_{\text{norm}} + 0.20 \times W_{\text{norm}}\right)\right)$$
  - Point-and-click meteorological inspections on the live satellite map.

---

## 🧮 Mathematical Formulation: Equation (1)

Atmospheric greenhouse gas emissions are quantified using the paper's formulated stoichiometric combustion model:

$$\mathbf{\text{CO}_2\text{ (t)} = A \times B \times CF \times Cf \times \left(\frac{44}{12}\right)}$$

### 📐 Parameter Definitions
- **$A$**: Burned Area in hectares ($\text{ha}$), calculated from camera FOV and GPS ground projection ($1\text{ ha} = 10{,}000\text{ m}^2$).
- **$B$**: Above-ground Biomass Density in metric tonnes per hectare ($\text{t/ha}$) from regional biome classification.
- **$CF$**: Combustion Factor ($0.0 - 1.0$), representing the proportion of biomass consumed by the flaming front.
- **$Cf$**: Carbon Fraction in dry matter (standard IPCC benchmark default: $0.47$).
- **$\frac{44}{12} \approx 3.6667$**: Stoichiometric molecular weight ratio converting elemental Carbon ($\text{C}$) to Carbon Dioxide ($\text{CO}_2$).

### 🔬 Step-by-Step Derivation Flow
```
Step 1: Dry Matter Affected (t)      = A × B
Step 2: Biomass Combusted (t)        = Dry Matter × CF
Step 3: Carbon Released (t C)        = Biomass Combusted × Cf
Step 4: Atmospheric CO2 Released (t) = Carbon Released × (44 / 12)
```

### 🌿 Biome Land-Cover Lookup Database

| Biome Ecosystem | Biomass Density $B$ ($\text{t/ha}$) | Combustion Factor $CF$ | Carbon Fraction $Cf$ | Typical Flora / Region |
| :--- | :---: | :---: | :---: | :--- |
| **Tropical Dry Forest** *(Case Study)* | **$180.0$** | **$0.50$** | **$0.47$** | Deciduous dry reserves, Bandipur, Teak woodlands |
| **Tropical Rainforest** | $250.0$ | $0.50$ | $0.47$ | Dense evergreen canopy, Western Ghats, Amazon |
| **Temperate Forest** | $150.0$ | $0.45$ | $0.47$ | Mixed deciduous and pine woodlands |
| **Boreal Forest** | $90.0$ | $0.40$ | $0.47$ | High-latitude coniferous taiga |
| **Grassland / Low Biomass** | $50.0$ | $0.70$ | $0.47$ | Open savannas, dry grass plains |
| **Shrubland / Savannah** | $20.0$ | $0.72$ | $0.47$ | Arid shrub, thorny scrubland |

### 📊 Benchmark Case Study: Tropical Dry Forest Reserve
As validated in Section 7 of the published paper:
- **Scenario**: Candidate fire localized in a **Tropical Dry Forest** reserve.
- **Detection**: YOLO localization yields confidence **$0.94$**.
- **GPS Calibration**: Burned area $A = 5.2\text{ ha}$, $B = 180.0\text{ t/ha}$, $CF = 0.50$, $Cf = 0.47$.
- **Step 1 (Dry Matter)**: $5.2 \times 180.0 = \mathbf{936.0\text{ t}}$
- **Step 2 (Biomass Combusted)**: $936.0 \times 0.50 = \mathbf{468.0\text{ t}}$
- **Step 3 (Carbon Released)**: $468.0 \times 0.47 = \mathbf{219.96\text{ t C}}$
- **Step 4 ($\text{CO}_2$ Released)**: $219.96 \times (44/12) \approx \mathbf{806.52\text{ t CO}_2}$
- **Ecological Equivalency**: Equivalent to annual emissions from **$174$ passenger vehicles** ($>150$ cited in Section 7.3). Categorized as **Critical Severity**, triggering automated emergency firefighting mobilization.

---

## 🔬 Literature Survey & Comparative Analysis

| Feature / Metric | FireNet-CNN [10] | Standard YOLOv7/v8 [2] | Ensemble CNN [8] | Sensor+Transf. [9] | UAV-CNN [26] | **Our Framework** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Real-Time FPS (>30)** | Partial | **Yes** | No | **Yes** | **Yes** | **Yes (129 FPS GPU / 92.5 e2e)** |
| **Multi-Modal Data Fusion** | No | No | No | No | Partial | **Yes (Vision + Weather + FWI)** |
| **Live Satellite Telemetry** | No | No | No | No | No | **Yes (NASA FIRMS VIIRS/MODIS)** |
| **Live Ground Weather API** | No | No | No | No | No | **Yes (Open-Meteo Integration)** |
| **False-Positive Control Matrix** | No | No | Partial | No | No | **Yes (Dynamic IoT Suppression)** |
| **GPS Burn Area Calculation** | No | No | No | No | **Yes** | **Yes (Automated FOV Projection)** |
| **Carbon Impact ($\text{t CO}_2$)** | No | No | No | No | No | **Yes (Equation 1 Derivation)** |
| **Explainable AI (Grad-CAM)** | **Yes** | No | No | No | No | **Yes (Dual Heatmap Overlay)** |
| **Severity-Tiered Alerting** | No | No | No | No | No | **Yes (Low, Medium, Critical)** |
| **Automated Agency Reports** | No | No | No | No | No | **Yes (Certified PDF/JSON Audit)** |
| **Single-Page Appendices** | No | No | No | No | No | **Yes (ReportLab Single-Page PDF)** |

---

## 📂 Project Repository Structure

```
finalyearproject/
├── ICAI4SG_Research Paper-40.pdf     # Published research paper (ICAI4SG)
├── Forest_Fire_IEEE_Paper_Final_26_.pdf # Implementation IEEE paper
├── Project_Report_Appendices.pdf      # Strictly single-page formal project report appendices
├── Project_Report_Appendices.md       # Markdown source for report appendices
├── .gitignore                         # Comprehensive Git ignore rules
├── README.md                          # Full repository documentation (this file)
│
├── AI-ForestFire-CarbonAnalysis/      # Core Operational Platform
│   ├── Backend/                       # FastAPI High-Performance Asynchronous REST API
│   │   ├── main.py                    # Server entrypoint, CORS & route registration
│   │   └── app/
│   │       ├── config.py              # Environment configuration & canonical upload directories
│   │       ├── routers/
│   │       │   ├── detection.py       # YOLOv8 + Grad-CAM vision inference
│   │       │   ├── satellite.py       # NASA FIRMS live satellite & Open-Meteo weather router
│   │       │   ├── carbon.py          # Equation (1) carbon quantification engine
│   │       │   ├── alerts.py          # Multi-channel notification dispatcher
│   │       │   ├── analytics.py       # Telemetry aggregation & FWI index
│   │       │   ├── reports.py         # Certified agency disaster audit reports
│   │       │   └── feedback.py        # Operator verification & retraining queue
│   │       └── services/
│   │           └── fusion_engine.py   # Multimodal weather & IoT sensor fusion
│   ├── Carbon-module/
│   │   └── carbon_calculator.py       # Standalone mathematical derivation engine
│   ├── ai-model/
│   │   ├── inference/
│   │   │   ├── predict.py             # YOLOv8 bounding box predictor (zero mock fallbacks)
│   │   │   └── gradcam.py             # PyTorch Grad-CAM saliency generator
│   │   ├── models/
│   │   │   ├── yolo11n_fire.pt        # Active fine-tuned YOLO11n wildfire model weights (5 classes)
│   │   │   ├── yolov8n_fire.pt        # Baseline A fine-tuned YOLOv8n wildfire model weights (5 classes)
│   │   │   ├── fire_classifier.pt     # Balanced PyTorch binary classifier (FLAME UAV drone)
│   │   │   ├── yolo11n.pt             # Base YOLO11n COCO weights
│   │   │   ├── yolov8n.pt             # Base YOLOv8n COCO weights
│   │   │   ├── yolo11n_metrics.json   # Detailed YOLO11n Table IV metrics
│   │   │   └── training_metrics.json  # Combined Table IV & FLAME benchmark metrics
│   │   ├── train_yolov8_custom.py     # GPU-accelerated YOLOv8 fine-tuning script
│   │   └── train_classifier.py        # PyTorch classifier training script
│   ├── database/
│   │   ├── connection.py              # Motor AsyncIOMotorClient with offline fallback
│   │   ├── models.py                  # Pydantic schemas (Detections, Carbon, Alerts)
│   │   └── seed_db.py                 # Historical reserve incident seeder
│   ├── frontend/                      # Modern React 18 + Vite + Tailwind CSS Dashboard
│   │   ├── public/samples/            # 80+ benchmark test photos for web dashboard
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   │   ├── FireDetectionPage.tsx  # Vision upload, Grad-CAM toggle, Dynamic IoT Sliders
│   │   │   │   ├── LiveMonitoringPage.tsx # Leaflet GIS map with NASA satellite live layer
│   │   │   │   ├── CarbonPage.tsx         # Interactive Equation (1) & Case Study loader
│   │   │   │   ├── DashboardPage.tsx      # Real-time command center & GIS preview
│   │   │   │   ├── ReportsPage.tsx        # Environmental compliance & audit reports
│   │   │   │   └── AlertsPage.tsx         # Active hazard queue & resolution panel
│   │   │   ├── components/charts/     # Recharts & Chart.js telemetry charts
│   │   │   └── components/map/        # Leaflet GIS tracker & satellite map components
│   │   ├── package.json
│   │   └── vite.config.ts             # Dev server with reverse proxy for /api and /uploads
│   ├── tests/
│   │   └── test_backend_api.py        # Automated test suite (14/14 passing)
│   └── requirements.txt               # Python backend dependencies
│
└── ML_Models/                         # Benchmark Datasets & Model Training Pipelines
    ├── benchmark_testPhotos/          # 81 benchmark test photos extracted from research
    ├── ForestGuard-AI/                # YOLOv11 end-to-end training & export pipeline
    ├── bowfire/                       # BoWFire benchmark optical frame dataset
    ├── fire-dataset/                  # Curated fire and smoke image samples
    ├── forest fire.v10-v3...yolov11/  # Roboflow advanced augmentation dataset (2,892 images)
    ├── Forest Fire.v8i.yolov11/       # Roboflow YOLOv11 bounding box annotations
    ├── no fire images/                # Negative control false-positive suppression dataset
    └── Flame/                         # FLAME dataset model architecture schema
```

---

## ⚡ Quickstart & Execution Guide

### 1. Prerequisites
- **Python**: 3.10, 3.11, or 3.12 (GPU acceleration requires PyTorch with CUDA 12.4+)
- **Node.js**: v18.0.0 or higher (with `npm`)
- **Git**: Installed with command line tools
- **MongoDB** *(Optional)*: Runs locally on `mongodb://localhost:27017`. If MongoDB is offline, the backend automatically operates in resilient zero-crash fallback mode.

---

### 2. Backend Setup & Startup

```powershell
# Navigate to the core platform directory
cd "AI-ForestFire-CarbonAnalysis"

# Create and activate Python virtual environment
python -m venv .venv
# On Windows:
.venv\Scripts\Activate.ps1
# On Linux/macOS:
source .venv/bin/activate

# Install backend dependencies (for CUDA 12.4 GPU acceleration):
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu124
pip install -r requirements.txt

# Start the FastAPI High-Performance Server
uvicorn Backend.main:app --host 127.0.0.1 --port 8000 --reload
```

- **Interactive API Swagger Docs**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **ReDoc Documentation**: [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)
- **System Health Endpoint**: [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)

---

### 3. Frontend Dashboard Setup & Startup

```powershell
# In a new terminal, navigate to the frontend directory
cd "AI-ForestFire-CarbonAnalysis/frontend"

# Install frontend dependencies
npm install

# Launch Vite development server
npm run dev
```

- **Interactive Command Center**: [http://localhost:3000](http://localhost:3000) (or `http://localhost:5173`)

---

### 4. Running the Automated Test Suite

The repository includes a comprehensive automated test suite verifying all 5 architecture stages, including NASA FIRMS live satellite and Open-Meteo live weather feeds:

```powershell
cd "AI-ForestFire-CarbonAnalysis"

# Run tests with pytest
python -m pytest tests -v
```

**Verification Results:**
```
============================= test session starts =============================
tests/test_backend_api.py::test_root_endpoint PASSED                       [  7%]
tests/test_backend_api.py::test_health_check_endpoint PASSED               [ 14%]
tests/test_backend_api.py::test_carbon_presets_endpoint PASSED             [ 21%]
tests/test_backend_api.py::test_carbon_calculate_endpoint PASSED           [ 28%]
tests/test_backend_api.py::test_carbon_history_endpoint PASSED             [ 35%]
tests/test_backend_api.py::test_alerts_list_endpoint PASSED                [ 42%]
tests/test_backend_api.py::test_trigger_test_alert_endpoint PASSED         [ 50%]
tests/test_backend_api.py::test_analytics_summary_endpoint PASSED          [ 57%]
tests/test_backend_api.py::test_image_upload_and_detection PASSED          [ 64%]
tests/test_backend_api.py::test_research_paper_case_study_benchmark PASSED [ 71%]
tests/test_backend_api.py::test_reports_endpoints PASSED                   [ 78%]
tests/test_backend_api.py::test_feedback_retraining_loop_endpoints PASSED  [ 85%]
tests/test_backend_api.py::test_live_nasa_satellite_hotspots_endpoint PASSED [ 92%]
tests/test_backend_api.py::test_live_ground_weather_openmeteo_endpoint PASSED [100%]
============================== 14 passed in 10.98s =============================
```

---

## 📡 REST API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Server status and database connectivity check |
| `POST` | `/api/v1/detections/upload` | Upload optical image for custom YOLO11n (`yolo11n_fire.pt`) detection & saliency XAI generation |
| `POST` | `/api/pipeline` | Full end-to-end execution: Detection + Fusion + Carbon + Alerts |
| `GET` | `/api/v1/satellite/live-hotspots` | **Real NASA FIRMS live satellite active thermal anomalies + FRP + $\text{CO}_2$** |
| `GET` | `/api/v1/satellite/live-weather` | **Live Open-Meteo ground weather feed + Canadian Fire Weather Index (FWI)** |
| `GET` | `/api/carbon/presets` | Get default biomass, combustion factor, and carbon fraction by biome |
| `POST` | `/api/carbon/calculate` | Execute Equation (1) carbon footprint derivation |
| `GET` | `/api/carbon/case-study` | Retrieve the Section 7 Tropical Dry Forest benchmark calculation |
| `GET` | `/api/alerts` | List historical and active wildfire incidents |
| `POST` | `/api/alerts/dispatch` | Trigger multi-channel SMS/Email agency emergency notification |
| `GET` | `/api/analytics/summary` | Real-time aggregate telemetry, fire risk index, and monthly stats |
| `GET` | `/api/reports/list` | Download certified disaster audit reports |
| `POST` | `/api/feedback` | Submit operator ground-truth verification for continuous retraining |

---

## 💻 Tech Stack & Frameworks

- **Backend**: FastAPI, Uvicorn, Python 3.10+, Pydantic v2, Motor (Async MongoDB), NumPy, Pandas, ReportLab
- **Computer Vision & AI**: Ultralytics YOLO11n / YOLOv8n (`yolo11n_fire.pt`, `yolov8n_fire.pt`), PyTorch 2.6.0+cu124, Torchvision, OpenCV, Saliency XAI
- **Satellite & Meteorological APIs**: NASA FIRMS REST API (VIIRS NOAA-20/21 & MODIS), Open-Meteo API
- **Frontend Dashboard**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Leaflet / Esri Spaceborne World Imagery, Recharts, Chart.js
- **Testing & Quality Assurance**: Pytest, Pytest-AsyncIO, HTTPX

---

## 📜 Citation

If you use this project, models, datasets, or the Equation (1) carbon calculation methodology in your research, please cite:

```bibtex
@inproceedings{patil2026forestfire,
  title={AI-Based Forest Fire Detection System with Carbon Footprint Impact Analysis},
  author={Patil, Kavita and Bhosale, Sujal and Gavhane, Gaurav and Khatal, Amar and Giri, Vedashri},
  booktitle={Proceedings of the International Conference on Artificial Intelligence for Social Good (ICAI4SG)},
  year={2026},
  organization={JSPM's Rajarshi Shahu College of Engineering, Pune, India}
}
```

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](AI-ForestFire-CarbonAnalysis/LICENSE) file for full details.
