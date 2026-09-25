<div align="center">

# 🌲 AI-Based Forest Fire Detection System with Carbon Footprint Impact Analysis
### *Autonomous Edge-Vision Detection, Multi-Modal Sensor Fusion, and Biome-Aware Atmospheric $\text{CO}_2$ Quantification*

[![Python](https://img.shields.io/badge/Python-3.10%20%7C%203.11%20%7C%203.12-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React%2018-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![YOLOv8](https://img.shields.io/badge/Ultralytics-YOLOv8-FF6F00?style=for-the-badge&logo=yolo&logoColor=white)](https://ultralytics.com/)
[![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
[![Tests Passing](https://img.shields.io/badge/Tests-12%2F12%20Passing-brightgreen?style=for-the-badge&logo=pytest&logoColor=white)]()

<br/>

**Published Research Paper Implementation & Engineering Capstone Project**  
*Presented at ICAI4SG: International Conference on Artificial Intelligence for Social Good*  
📄 **[Read Full Published Research Paper (ICAI4SG-40.pdf)](ICAI4SG_Research%20Paper-40.pdf)**

</div>

---

## 👥 Authors & Academic Affiliation

**Department of Computer Science and Business Systems**  
**JSPM's Rajarshi Shahu College of Engineering, Pune, Maharashtra, India**

| Author | Role | Email |
| :--- | :--- | :--- |
| **Prof. Kavita Patil** | Faculty Guide & Supervisor | `kmpatil_csbs@jspmrscoe.edu.in` |
| **Sujal Bhosale** | Core Architecture & ML Lead | `sujalbhosale.sb@gmail.com` |
| **Gaurav Gavhane** | Pipeline & Cloud Engineering | `gavhanegs18@gmail.com` |
| **Amar Khatal** | Frontend & UI/UX Systems | `amarkhatal2005@gmail.com` |
| **Vedashri Giri** | Research & Data Analytics | `girivedashri2015@gmail.com` |

---

## 📑 Executive Summary

Wildfires destroy tens of millions of hectares of forest annually, annihilating delicate ecosystems, threatening human settlements, and releasing gigatons of stored carbon into the atmosphere. While contemporary computer vision models (such as standalone CNNs and YOLO object detectors) achieve high visual detection accuracy (>93%), **existing systems stop at detection alone**. They fail to answer the most critical ecological question: **What is the quantified environmental cost and atmospheric $\text{CO}_2$ release of the wildfire?**

Furthermore, practical edge deployment on Unmanned Aerial Vehicles (UAVs) faces severe challenges:
1. High computational overhead of heavy vision models on low-power drone hardware.
2. High false-alarm rates triggered by sun reflections, red/yellow vehicles, dust plumes, and autumn foliage.
3. Severe geographical bias when models trained on temperate or Mediterranean biomes fail in tropical dry reserves.
4. Absence of severity-ranked reporting protocols to prioritize firefighter dispatch.

### 🌟 Project Contribution
This repository delivers a **5-stage end-to-end operational platform** bridging:
- **Real-Time Edge Detection**: High-speed YOLOv8 flame and smoke localized bounding-box inference (<45ms/frame).
- **Explainable AI (XAI)**: Dual-stream Grad-CAM saliency heatmaps highlighting convolutional visual activations for operator verification.
- **Multimodal False-Positive Suppression**: Cross-verification of optical detections with weather metrics (Temperature, Relative Humidity, Wind Speed) and the Canadian Fire Weather Index (FWI).
- **Biome-Aware Carbon Footprint Quantification**: Rigorous calculation of greenhouse gas emissions ($\text{t CO}_2$) via **Equation (1)** using GPS-calibrated burn area and regional biomass density presets.
- **Automated Emergency Dispatch**: Severity-tiered notifications (Low, Medium, Critical) with automated SMS/Email agency alerting and certified PDF/JSON disaster incident audit reports.

---

## 🏗️ 5-Stage System Architecture

```mermaid
flowchart TD
    subgraph STAGE1["Stage 1: Real-Time Optical Data Acquisition"]
        UAV["🛰️ UAV Drone / Tower Cameras"] --> Preproc["Image Preprocessing & Normalization"]
    end

    subgraph STAGE2["Stage 2: Vision & Explainable AI (XAI)"]
        Preproc --> YOLO["🔥 YOLOv8 Detection Engine<br/>(Flame & Smoke BBoxes + Confidence)"]
        Preproc --> GradCAM["🧠 Grad-CAM Saliency Engine<br/>(Visual Attention Heatmap)"]
    end

    subgraph STAGE3["Stage 3: Multimodal Fusion & Suppression"]
        YOLO --> Fusion{"Multi-Modal Fusion Matrix"}
        GradCAM --> Fusion
        IoT["🌡️ Weather & IoT Sensors<br/>(Temp, Humidity, Wind, FWI)"] --> Fusion
        Fusion -- "Sensor Risk Confirmed" --> ValidatedFire["Confirmed Hazard Event"]
        Fusion -- "Sensor Discrepancy" --> FP["False-Positive Suppressed"]
    end

    subgraph STAGE4["Stage 4: Carbon Engine & Severity Ranking"]
        ValidatedFire --> GPS["📍 GPS FOV Area Calibration (ha)"]
        GPS --> BiomeDB[("🌿 Biome Land-Cover Lookup<br/>(Tropical Dry, Rainforest, Boreal)")]
        BiomeDB --> Eq1["🧮 Equation (1) Stepwise Derivation<br/>Dry Matter ➔ Carbon ➔ CO2 Tonnes"]
        Eq1 --> Severity{"Severity Classifier<br/>Low / Medium / Critical"}
    end

    subgraph STAGE5["Stage 5: Alerting & Retraining Loop"]
        Severity --> AlertEngine["🚨 Multi-Channel Dispatch<br/>(SMS, Email, Agency Alert)"]
        Severity --> Reports["📄 Certified Disaster Audit PDF/JSON"]
        AlertEngine --> Retrain["🔁 Retraining Feedback Queue<br/>(Continuous Learning)"]
    end

    style STAGE1 fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#fff
    style STAGE2 fill:#1e1b4b,stroke:#818cf8,stroke-width:2px,color:#fff
    style STAGE3 fill:#14532d,stroke:#4ade80,stroke-width:2px,color:#fff
    style STAGE4 fill:#701a75,stroke:#f472b6,stroke-width:2px,color:#fff
    style STAGE5 fill:#450a0a,stroke:#f87171,stroke-width:2px,color:#fff
```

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
| **Real-Time FPS (>30)** | Partial | **Yes** | No | **Yes** | **Yes** | **Yes (>35 FPS)** |
| **Multi-Modal Data Fusion** | No | No | No | No | Partial | **Yes (Vision + Weather + FWI)** |
| **False-Positive Control Matrix** | No | No | Partial | No | No | **Yes (Suppression Matrix)** |
| **GPS Burn Area Calculation** | No | No | No | No | **Yes** | **Yes (Automated FOV Projection)** |
| **Carbon Impact ($\text{t CO}_2$)** | No | No | No | No | No | **Yes (Equation 1 Derivation)** |
| **Explainable AI (Grad-CAM)** | **Yes** | No | No | No | No | **Yes (Dual Heatmap Overlay)** |
| **Severity-Tiered Alerting** | No | No | No | No | No | **Yes (Low, Medium, Critical)** |
| **Automated Agency Reports** | No | No | No | No | No | **Yes (Certified PDF/JSON Audit)** |
| **Continuous Retraining Loop** | No | No | No | No | No | **Yes (Operator Feedback Queue)** |

---

## 📂 Project Repository Structure

```
finalyearproject/
├── ICAI4SG_Research Paper-40.pdf     # Published research paper
├── .gitignore                         # Comprehensive Git ignore rules
├── README.md                          # Full repository documentation (this file)
│
├── AI-ForestFire-CarbonAnalysis/      # Core Operational Platform
│   ├── Backend/                       # FastAPI High-Performance Asynchronous REST API
│   │   ├── main.py                    # Server entrypoint, CORS & route registration
│   │   └── app/
│   │       ├── config.py              # Environment configuration & fallbacks
│   │       ├── routers/
│   │       │   ├── detection.py       # YOLOv8 + Grad-CAM vision inference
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
│   │   │   ├── predict.py             # YOLOv8 bounding box predictor
│   │   │   └── gradcam.py             # PyTorch Grad-CAM saliency generator
│   │   ├── models/
│   │   │   ├── yolov8n.pt             # Base YOLOv8 model weights
│   │   │   └── fire_classifier.pt     # Deep convolutional fire classifier
│   │   ├── train_yolov8.py            # YOLOv8 fine-tuning script
│   │   └── train_classifier.py        # PyTorch classifier training script
│   ├── database/
│   │   ├── connection.py              # Motor AsyncIOMotorClient with offline fallback
│   │   ├── models.py                  # Pydantic schemas (Detections, Carbon, Alerts)
│   │   └── seed_db.py                 # Historical reserve incident seeder
│   ├── frontend/                      # Modern React 18 + Vite + Tailwind CSS Dashboard
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   │   ├── FireDetectionPage.tsx  # Vision upload, Grad-CAM toggle, Live Pipeline
│   │   │   │   ├── CarbonPage.tsx         # Interactive Equation (1) & Case Study loader
│   │   │   │   ├── DashboardPage.tsx      # Real-time command center & GIS preview
│   │   │   │   ├── ReportsPage.tsx        # Environmental compliance & audit reports
│   │   │   │   ├── LiveMonitoringPage.tsx # Multi-camera drone stream simulation
│   │   │   │   └── AlertsPage.tsx         # Active hazard queue & resolution panel
│   │   │   ├── components/charts/     # Recharts & Chart.js telemetry charts
│   │   │   └── components/map/        # Leaflet GIS tracker components
│   │   ├── package.json
│   │   └── vite.config.ts
│   ├── tests/
│   │   └── test_backend_api.py        # Automated test suite (12/12 passing)
│   └── requirements.txt               # Python backend dependencies
│
└── ML_Models/                         # Benchmark Datasets & Model Training Pipelines
    ├── README.md                      # ML_Models catalog & documentation
    ├── ForestGuard-AI/                # YOLOv11 end-to-end training & export pipeline
    ├── bowfire/                       # BoWFire benchmark optical frame dataset
    ├── fire-dataset/                  # Curated fire and smoke image samples
    ├── forest fire.v10-v3...yolov11/  # Roboflow advanced augmentation dataset
    ├── Forest Fire.v8i.yolov11/       # Roboflow YOLOv11 bounding box annotations
    ├── no fire images/                # Negative control false-positive suppression dataset
    └── Flame/                         # FLAME dataset model architecture schema
```

---

## ⚡ Quickstart & Execution Guide

### 1. Prerequisites
- **Python**: 3.10, 3.11, or 3.12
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

# Install backend dependencies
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

- **Interactive Command Center**: [http://localhost:5173](http://localhost:5173)

---

### 4. Running the Automated Test Suite

The repository includes a comprehensive automated test suite verifying all 5 architecture stages:

```powershell
cd "AI-ForestFire-CarbonAnalysis"

# Run tests with pytest
pytest tests -v
```

**Verification Results:**
```
============================= test session starts =============================
tests/test_backend_api.py::test_health_endpoint PASSED                    [  8%]
tests/test_backend_api.py::test_analytics_summary PASSED                  [ 16%]
tests/test_backend_api.py::test_alerts_list PASSED                        [ 25%]
tests/test_backend_api.py::test_reports_list PASSED                       [ 33%]
tests/test_backend_api.py::test_carbon_presets PASSED                      [ 41%]
tests/test_backend_api.py::test_carbon_calculation_tropical_dry PASSED    [ 50%]
tests/test_backend_api.py::test_carbon_calculation_zero_area PASSED       [ 58%]
tests/test_backend_api.py::test_case_study_endpoint PASSED                [ 66%]
tests/test_backend_api.py::test_detection_invalid_file PASSED             [ 75%]
tests/test_backend_api.py::test_detection_valid_image PASSED              [ 83%]
tests/test_backend_api.py::test_pipeline_e2e_endpoint PASSED              [ 91%]
tests/test_backend_api.py::test_feedback_submission PASSED                [100%]
============================== 12 passed in 1.48s ==============================
```

---

## 📡 REST API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Server status and database connectivity check |
| `POST` | `/api/detect` | Upload optical image for YOLOv8 detection & Grad-CAM XAI generation |
| `POST` | `/api/pipeline` | Full end-to-end execution: Detection + Fusion + Carbon + Alerts |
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

- **Backend**: FastAPI, Uvicorn, Python 3.10+, Pydantic v2, Motor (Async MongoDB), NumPy, Pandas
- **Computer Vision & AI**: Ultralytics YOLOv8, PyTorch, Torchvision, OpenCV, Grad-CAM (Saliency XAI)
- **Frontend Dashboard**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Leaflet / OpenStreetMap, Recharts, Chart.js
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
