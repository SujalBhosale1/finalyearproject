# AI-Based Forest Fire Detection System with Carbon Footprint Impact Analysis

[![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg)](https://fastapi.tiangolo.com/)
[![React + Vite](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-61DAFB.svg)](https://vitejs.dev/)
[![YOLOv8](https://img.shields.io/badge/Computer%20Vision-YOLOv8-FF6F00.svg)](https://ultralytics.com/)
[![NASA FIRMS](https://img.shields.io/badge/NASA-FIRMS%20Live%20Satellite-0052cc.svg)](https://firms.modaps.eosdis.nasa.gov/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Tests Passing](https://img.shields.io/badge/Tests-14%2F14%20Passed-brightgreen.svg)]()

> **Final Year Engineering Capstone Project & Published Research Implementation**  
> Based on the paper: *"AI-Based Forest Fire Detection System with Carbon Footprint Impact Analysis"*  
> **Authors**: Kavita Patil¹, Sujal Bhosale², Gaurav Gavhane³, Amar Khatal⁴, Vedashri Giri⁵  
> **Affiliation**: Department of Computer Science and Business Systems, JSPM's Rajarshi Shahu College of Engineering, Pune, India  
> **Contact**: `kmpatil_csbs@jspmrscoe.edu.in` | `sujalbhosale.sb@gmail.com` | `gavhanegs18@gmail.com` | `amarkhatal2005@gmail.com` | `girivedashri2015@gmail.com`  
> 📄 **Published Research Paper**: [ICAI4SG_Research Paper-40.pdf](../ICAI4SG_Research%20Paper-40.pdf)  
> 📄 **Implementation IEEE Paper**: [Forest_Fire_IEEE_Paper_Final_26_.pdf](../Forest_Fire_IEEE_Paper_Final_26_.pdf)  
> 📑 **Single-Page Appendices**: [Project_Report_Appendices.pdf](../Project_Report_Appendices.pdf)

---

## 📖 Executive Summary & Academic Background

Wildfires destroy millions of hectares of forest annually, annihilating biodiversity, releasing decades of stored carbon back into the atmosphere, and accelerating global climate disruption. While modern computer vision approaches (CNNs, YOLO detectors, and transformers) have achieved remarkable visual detection accuracy (>93%), **existing systems stop at detection alone**. They fail to answer the most critical ecological question: **What is the quantified environmental cost and atmospheric $\text{CO}_2$ release of the wildfire?**

Furthermore, edge deployment on Unmanned Aerial Vehicles (UAVs) is constrained by computational complexity, false alarms caused by non-fire optical interference or ground sensor anomalies, and acute geographical bias when models trained on Mediterranean biomes fail in tropical dry or rainforest ecosystems.

This project delivers a **5-stage end-to-end operational platform** bridging real-time deep learning detection (YOLOv8) with **biome-aware carbon footprint quantification (Equation 1)**, **multimodal false-positive suppression (satellite/IoT fusion)**, **Grad-CAM explainable AI (XAI)**, and **automated agency-level emergency response dispatching**.

---

## 🔬 Research Paper Synthesis

### 1. Five Persisting Vulnerabilities Addressed
1. **Environmental Impact Neglect**: Traditional systems do not quantify $\text{CO}_2$ emissions based on biome type, biomass density, and burned area.
2. **Computational Constraints on Edge/Drones**: Heavy transformer/ensemble architectures cannot operate within real-time UAV battery/compute constraints.
3. **Geographical & Biome Bias**: Existing models trained on restricted datasets overfit to regional flora and cannot generalize across diverse biomes.
4. **Edge Case Misses**: Smoke of distant fires, early-stage nascent flames, and partial canopy occlusions.
5. **Lack of Actionable Emergency Response**: Absence of severity-ranked reporting protocols to prioritize firefighter dispatch.

### 2. Comparative Positioning (from Paper Table 1 & Table 2)

| Capability | FireNet-CNN [10] | YOLOv7/v8 [2] | Ensemble [8] | Sensor+Transf. [9] | UAV-CNN [26] | **Proposed Framework (This Project)** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Real-Time Capable** | Partial | **Yes** | No | **Yes** | **Yes** | **Yes** |
| **Multi-Modal Fusion** | No | No | No | No | Partial | **Yes (Vision + IoT + Satellite)** |
| **Cross-Source False-Positive Control** | No | No | Partial | No | No | **Yes (Decision Logic Matrix)** |
| **Burn-Area Estimation** | No | No | No | No | **Yes** | **Yes (GPS-Calibrated Bounding Box)** |
| **Carbon-Footprint Quantification** | No | No | No | No | No | **Yes (Equation 1 Derivation)** |
| **Grad-CAM Interpretability (XAI)** | **Yes** | No | No | No | No | **Yes (Dual Optical & Saliency View)** |
| **Severity-Tiered Alerting** | No | No | No | No | No | **Yes (Low, Medium, Critical)** |
| **Edge / UAV Deployable** | Limited | **Yes** | No | **Yes** | **Yes** | **Yes (Optimized YOLOv8/CNN)** |

---

## 🧮 Mathematical Formulation: Equation (1)

The carbon module computes greenhouse gas emissions in metric tonnes ($\text{t}$) using the paper's formulated combustion equation:

$$\text{CO}_2\text{ (t)} = A \times B \times CF \times Cf \times \left(\frac{44}{12}\right)$$

### Notation & Derivation Parameters
- **$A$**: Burned area in hectares ($\text{ha}$), estimated from optical bounding box coverage and camera/UAV ground FOV GPS calibration ($1\text{ ha} = 10{,}000\text{ m}^2$).
- **$B$**: Above-ground biomass density ($\text{t/ha}$) retrieved from the biome land-cover lookup database.
- **$CF$**: Combustion factor (fraction of dry matter consumed by the fire front, $0.0 - 1.0$).
- **$Cf$**: Carbon fraction in dry biomass (standard default $0.47$, range $0.45 - 0.47$).
- **$\frac{44}{12} \approx 3.6667$**: Molecular weight conversion ratio converting elemental Carbon ($\text{C}$) to Carbon Dioxide ($\text{CO}_2$).

### 4-Step Stepwise Derivation (Section 7.2)
1. **Dry Matter Affected ($t$)**:
   $$\text{Dry Matter} = A \times B$$
2. **Biomass Combusted ($t$)**:
   $$\text{Biomass Combusted} = \text{Dry Matter} \times CF$$
3. **Carbon Released ($t\text{ C}$)**:
   $$\text{Carbon Released} = \text{Biomass Combusted} \times Cf$$
4. **$\text{CO}_2$ Released ($t\text{ CO}_2$)**:
   $$\text{CO}_2\text{ Released} = \text{Carbon Released} \times \left(\frac{44}{12}\right)$$

### Biome Land-Cover Lookup Presets

| Biome Type | Biomass Density $B$ ($\text{t/ha}$) | Combustion Factor $CF$ | Carbon Fraction $Cf$ | Typical Ecosystem |
| :--- | :---: | :---: | :---: | :--- |
| **Tropical Dry Forest** *(Case Study)* | **$180.0$** | **$0.50$** | **$0.47$** | Deciduous dry reserves, Bandipur, teak woodlands |
| **Tropical Rainforest** | $250.0$ | $0.50$ | $0.47$ | Dense canopy, Western Ghats, Amazon basin |
| **Temperate Forest** | $150.0$ | $0.45$ | $0.47$ | Mixed deciduous and pine woodlands |
| **Boreal Forest** | $90.0$ | $0.40$ | $0.47$ | High-latitude coniferous taiga |
| **Grassland / Low Biomass** | $50.0$ | $0.70$ | $0.47$ | Open savannas, dry grass plains |
| **Shrubland / Savannah** | $20.0$ | $0.72$ | $0.47$ | Arid shrub, thorny scrubland |

### Section 7 Illustrative Case Study Benchmark
- **Input Scenario**: Candidate fire detected in a **Tropical Dry Forest** region. YOLO localization returns bounding box confidence **$0.94$**. GPS calibration yields burned area $A = 5.2\text{ ha}$, $B = 180\text{ t/ha}$, $CF = 0.50$, $Cf = 0.47$.
- **Step 1: Dry matter affected**: $5.2 \times 180 = 936.0\text{ t}$
- **Step 2: Biomass combusted**: $936.0 \times 0.50 = 468.0\text{ t}$
- **Step 3: Carbon released**: $468.0 \times 0.47 = 219.96\text{ t C}$
- **Step 4: $\text{CO}_2$ released**: $219.96 \times (44/12) \approx \mathbf{806.52\text{ t CO}_2}$
- **Interpretation**: Equivalent to the annual emissions of over **$174$ passenger vehicles** ($>150$ cited in Section 7.3). Ranked **Critical Severity** $\rightarrow$ Triggers automated Agency GIS Alert and emergency firefighting dispatch.

---

## 🏗️ 5-Stage System Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│               STAGE 1: REAL-TIME VISUAL DATA CAPTURING                │
│  (UAV Drone / Tower / Satellite Frame Acquisition, Augment, Normalise) │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│               STAGE 2: COMPUTER VISION & GRAD-CAM XAI                  │
│  - YOLOv8 Object Detection (Flame & Smoke Bounding Boxes + Confidence) │
│  - Grad-CAM Interpretability Saliency Heatmap Overlay (Feature Maps)   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│         STAGE 3: MULTIMODAL SENSOR FUSION & CORROBORATION              │
│  - Satellite / IoT Weather Feed (Temp °C, Relative Humidity %, Wind)   │
│  - Canadian Fire Weather Index (FWI) / Fire Risk Index (FRI 0-100)     │
│  - False-Positive Control Logic (Vision corroborated by Sensor FRI)    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│       STAGE 4: BIOME-AWARE CARBON ENGINE & SEVERITY RANKING            │
│  - GPS-Calibrated Burn Area (ha) + Land Cover Biome Parameter Lookup   │
│  - Equation (1) Stepwise Derivation (Dry Matter -> C -> CO2 tonnes)    │
│  - Severity Classification: Low (<50 t), Medium (50-500 t), Critical   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│         STAGE 5: ALERTING, AGENCY REPORTING & CONTINUOUS RETRAINING    │
│  - Multi-Channel Dispatch (SMS, Email, GIS Map, Agency Alert)          │
│  - Certified Environmental Audit PDF/JSON Incident Reports             │
│  - Continuous Retraining Feedback Queue (Operator Verification Loop)   │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 📁 Repository Structure

```
Finalyr_project/
├── ICAI4SG_Research Paper-40.pdf     # Authors' published research paper
├── ML_Models/                         # Benchmark datasets (FLAME, BowFire, YOLOv11)
└── AI-ForestFire-CarbonAnalysis/      # Core Operational Platform
    ├── Backend/                       # FastAPI High-Performance Asynchronous REST API
    │   ├── main.py                    # Application entrypoint & CORS configuration
    │   └── app/
    │       ├── config.py              # Environment settings & configuration
    │       ├── routers/
    │       │   ├── detection.py       # YOLOv8 + Grad-CAM + Pipeline execution
    │       │   ├── carbon.py          # Equation (1) Carbon footprint engine
    │       │   ├── alerts.py          # Multi-channel emergency notification dispatch
    │       │   ├── analytics.py       # Telemetry aggregation & risk index
    │       │   ├── reports.py         # Certified agency disaster audit reports
    │       │   └── feedback.py        # Continuous learning & model retraining queue
    │       └── services/
    │           └── fusion_engine.py   # Multimodal IoT & weather sensor fusion logic
    ├── Carbon-module/
    │   └── carbon_calculator.py       # Biome lookup, Equation (1) derivation & case study
    ├── ai-model/
    │   ├── inference/
    │   │   ├── predict.py             # YOLO detector inference wrapper (yolo11n_fire.pt)
    │   │   └── gradcam.py             # Saliency heatmap generator (XAI)
    │   ├── models/
    │   │   ├── yolo11n_fire.pt        # Active fine-tuned YOLO11n wildfire weights (mAP@0.5=0.3932, P=0.5025)
    │   │   ├── yolov8n_fire.pt        # Baseline A fine-tuned YOLOv8n weights (mAP@0.5=0.3734, P=0.3908)
    │   │   ├── fire_classifier.pt     # Balanced PyTorch binary CNN weights (FLAME 8k train)
    │   │   ├── yolo11n.pt             # Base YOLO11n COCO weights
    │   │   ├── yolov8n.pt             # Base YOLOv8n COCO weights
    │   │   └── training_metrics.json  # Combined Table IV & FLAME benchmark metrics
    │   ├── train_yolov8_custom.py     # Custom GPU YOLO training script
    │   ├── train_classifier.py        # Balanced PyTorch binary CNN training & full FLAME test script
    │   └── evaluate_models.py         # Precision, Recall, mAP evaluation
    ├── alerts/
    │   └── notifier.py                # Simulated SMS, Email & Agency dispatch engine
    ├── database/
    │   ├── connection.py              # Motor AsyncIOMotorClient with fail-fast timeout
    │   ├── models.py                  # Pydantic schemas (Detections, Carbon, Alerts)
    │   └── seed_db.py                 # Historical reserve incident seeder
    ├── frontend/                      # Vite + React 18 + Tailwind CSS Dashboard
    │   ├── src/
    │   │   ├── pages/
    │   │   │   ├── FireDetectionPage.tsx  # Vision upload, Grad-CAM toggle, Live Pipeline
    │   │   │   ├── CarbonPage.tsx         # Interactive Equation (1) & Case Study loader
    │   │   │   ├── DashboardPage.tsx      # Real-time operations center & GIS preview
    │   │   │   ├── ReportsPage.tsx        # Environmental compliance & audit reports
    │   │   │   ├── LiveMonitoringPage.tsx # Multi-camera drone stream simulation
    │   │   │   └── AlertsPage.tsx         # Active hazard queue & resolution panel
    │   │   ├── components/charts/     # Recharts & Chart.js telemetry charts
    │   │   └── components/map/        # Leaflet GIS tracker components
    ├── tests/
    │   └── test_backend_api.py        # Automated test suite (14/14 passing)
    ├── uploads/                       # Persisted optical frames, annotated & Grad-CAM outputs
    └── requirements.txt               # Backend dependencies
```

---

## 🤖 Paper Table IV & Balanced FLAME Benchmark Results (RTX 4050 GPU)

* **5-Class Wildfire Detection (`forest fire.v10-v3-advanced-augmentation.yolov11` — 208 Held-Out Test Images / 609 Instances)**:
  * **Baseline A (`yolov8n_fire.pt`, stopped Ep 23 / best Ep 13)**: `P = 0.3908`, `R = 0.4300`, `F1 = 0.4095`, `mAP@0.5 = 0.3734`, `mAP@0.5:0.95 = 0.1690`, Latency = `5.14 ms` inf (`8.12 ms` e2e), **194.7 FPS** (`123.1 FPS` e2e).
  * **Baseline B (`yolo11n_fire.pt` ⭐ Active, stopped Ep 32 / best Ep 22)**: **`P = 0.5025`**, `R = 0.3968`, **`F1 = 0.4434`**, **`mAP@0.5 = 0.3932`**, **`mAP@0.5:0.95 = 0.1798`**, Latency = `7.73 ms` inf (`10.81 ms` e2e), **129.3 FPS** (`92.5 FPS` e2e).
* **Balanced FLAME UAV Binary Classifier (`fire_classifier.pt`)**: `8,000` balanced train frames (`4,000 Fire + 4,000 No_Fire`, `99.31%` train acc); full `8,617`-image FLAME test split (`5,137 Fire + 3,480 No_Fire`): **`Acc = 58.05%`**, `P = 0.6605`, `R = 0.6097` (`TP=3,132, FP=1,610, TN=1,870, FN=2,005`).

---

## 🚀 Quickstart & Setup Guide

### 1. Prerequisites
- **Python**: 3.10, 3.11, or 3.12
- **Node.js**: 18+ (with `npm`)
- **MongoDB** *(Optional)*: Runs locally on `mongodb://localhost:27017`. If MongoDB is offline, the backend automatically operates in resilient zero-crash fallback mode.

---

### 2. Backend Setup & Startup

1. **Navigate to the application root**:
   ```powershell
   cd "P:\Main Project\Finalyr_project\AI-ForestFire-CarbonAnalysis"
   ```

2. **Activate the Virtual Environment**:
   - **Windows (PowerShell)**:
     ```powershell
     .venv\Scripts\Activate.ps1
     ```
   - **Linux / macOS**:
     ```bash
     source .venv/bin/activate
     ```

3. **Install Dependencies** (if needed):
   ```bash
   pip install -r requirements.txt
   ```

4. **Launch the FastAPI Server**:
   ```bash
   uvicorn Backend.main:app --host 127.0.0.1 --port 8000 --reload
   ```

5. **Access Interactive API Documentation**:
   Open [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) in your browser for the Swagger UI.

---

### 3. Frontend Setup & Startup

1. **Navigate to the frontend directory**:
   ```powershell
   cd "P:\Main Project\Finalyr_project\AI-ForestFire-CarbonAnalysis\frontend"
   ```

2. **Install Node Packages**:
   ```bash
   npm install
   ```

3. **Start Vite Development Server**:
   ```bash
   npm run dev
   ```

4. **Access Operations Dashboard**:
   Open [http://localhost:5173](http://localhost:5173) in your browser.

---

### 4. Running the Automated Test Suite

Execute the full automated test suite verifying all 12 endpoints, Equation (1) derivations, and paper benchmarks:
```powershell
cd "P:\Main Project\Finalyr_project\AI-ForestFire-CarbonAnalysis"
.venv\Scripts\python.exe -m pytest tests -v
```

**Expected Test Output**:
```
tests/test_backend_api.py::test_root_endpoint PASSED
tests/test_backend_api.py::test_health_check_endpoint PASSED
tests/test_backend_api.py::test_carbon_presets_endpoint PASSED
tests/test_backend_api.py::test_carbon_calculate_endpoint PASSED
tests/test_backend_api.py::test_carbon_history_endpoint PASSED
tests/test_backend_api.py::test_alerts_list_endpoint PASSED
tests/test_backend_api.py::test_trigger_test_alert_endpoint PASSED
tests/test_backend_api.py::test_analytics_summary_endpoint PASSED
tests/test_backend_api.py::test_image_upload_and_detection PASSED
tests/test_backend_api.py::test_research_paper_case_study_benchmark PASSED
tests/test_backend_api.py::test_reports_endpoints PASSED
tests/test_backend_api.py::test_feedback_retraining_loop_endpoints PASSED
tests/test_backend_api.py::test_satellite_live_hotspots PASSED
tests/test_backend_api.py::test_satellite_live_weather PASSED

======================== 14 passed in 10.98s ========================
```

---

## 📡 Backend REST API Reference

| Endpoint | Method | Description |
| :--- | :---: | :--- |
| `/api/v1/satellite/live-hotspots` | `GET` | **NASA FIRMS live satellite active thermal anomaly feed (VIIRS/MODIS) + FRP + Equation (1) $\text{CO}_2$** |
| `/api/v1/satellite/live-weather` | `GET` | **Open-Meteo live ground meteorological feed + Canadian Fire Weather Index (FWI) & FRI** |
| `/api/v1/detections/upload` | `POST` | Ingests optical frame, runs YOLOv8, generates Grad-CAM heatmap, executes sensor fusion, computes Equation (1) $\text{CO}_2$, and dispatches alerts. |
| `/api/v1/detect` | `POST` | Lightweight detection endpoint for drone edge feeds. |
| `/api/v1/detections` | `GET` | Retrieves paginated historical detections. |
| `/api/v1/carbon/calculate` | `POST` | Computes Equation (1) with 4-step intermediate values, biome lookup, and vehicle equivalencies. |
| `/api/v1/carbon/case-study` | `GET` | Executes paper Section 7 case study benchmark ($5.2\text{ ha} \rightarrow 806.52\text{ t CO}_2$). |
| `/api/v1/carbon/presets` | `GET` | Returns biome parameter presets ($B$, $CF$, $Cf$). |
| `/api/v1/carbon/history` | `GET` | Fetches historical emissions estimation logs. |
| `/api/v1/alerts` | `GET` | Lists active and resolved emergency alerts. |
| `/api/v1/alerts/{id}/resolve`| `PATCH` | Resolves an active emergency alert. |
| `/api/v1/analytics/summary` | `GET` | Aggregated telemetry (total $\text{CO}_2$, burned hectares, active alerts). |
| `/api/v1/reports` | `GET` | Lists certified agency disaster incident assessment reports. |
| `/api/v1/reports/generate` | `POST` | Generates a new official disaster audit report. |
| `/api/v1/feedback/confirm` | `POST` | Records operator ground-truth verification for continuous retraining loop. |
| `/api/v1/feedback/queue` | `GET` | Checks status of queued samples for model retraining. |

---

## 👥 Team & Responsibilities

- **Kavita Patil**: Faculty Advisor & Research Supervisor.
- **Sujal Bhosale**: Lead Backend Engineer & System Architect (FastAPI services, MongoDB schemas, Multimodal Fusion Engine, Equation 1 API).
- **Vedashri Giri**: Frontend Lead & GIS Architect (Vite + React UI, Leaflet GIS mapping, Telemetry dashboards, Compliance Reports).
- **Gaurav Gavhane**: Dataset & Image Preprocessing Lead (FLAME, BowFire, VisiFire dataset curation and augmentation pipelines).
- **Amar Khatal**: Machine Learning Lead (YOLOv8 fine-tuning, PyTorch CNN binary classification, hyperparameter optimization).

---

## 📜 Citation & License

If you use this system or reference its methodology, please cite:
```bibtex
@article{patil2026forestfire,
  title={AI-Based Forest Fire Detection System with Carbon Footprint Impact Analysis},
  author={Patil, Kavita and Bhosale, Sujal and Gavhane, Gaurav and Khatal, Amar and Giri, Vedashri},
  journal={Department of Computer Science and Business Systems, JSPM's RSCOE, Pune},
  year={2026}
}
```

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
