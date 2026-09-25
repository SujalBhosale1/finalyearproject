# 🌲 AI Forest Fire Detection & Carbon Footprint Analysis
## 📘 Comprehensive Project Blueprint, Architecture Analysis & Execution Workflow

---

## 📌 Executive Summary

This document serves as the master engineering specification for the **AI-Based Forest Fire Detection and Carbon Footprint Impact Analysis** Capstone Project. The system integrates real-time deep learning computer vision (**YOLOv8**) with remote sensing IPCC carbon emission calculation models, GIS geospatial telemetry mapping (**Leaflet**), and automated multi-channel disaster notifications (**SMS, Email, Dashboard**).

---

## 🏗️ System Architecture & Data Flow

```mermaid
graph TD
    A["Drone / CCTV / Optical Stream"] -->|Image / Frame| B["YOLOv8 Detection Engine (ai-model/)"]
    B -->|BBox Coordinates & Conf| C["FastAPI Core Backend (Backend/)"]
    C -->|Bounding Box Area| D["IPCC Carbon Engine (Carbon-module/)"]
    C -->|Lat/Lon Coordinates| E["OpenWeather API Integration"]
    C -->|Write Detections & Carbon Logs| F[("MongoDB Database (database/)")]
    C -->|Severity Trigger| G["Multi-Channel Alerts System (alerts/)"]
    F -->|REST APIs & Telemetry| H["Vite + React GIS Dashboard (frontend/)"]
    G -->|SMS / Email Dispatch| I["Forest Rangers & Emergency First Responders"]
```

---

## 📊 System Component Inventory & Implementation Matrix

| Component | Directory | Core Technologies | Current Status | Target Deliverables |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend Web App** | `frontend/` | React 18, Vite, TypeScript, Tailwind CSS, Leaflet, Recharts, Lucide Icons | 🟢 Complete UI (14 Pages: Dashboard, Live Monitoring, Fire Detection, Carbon Module, Alerts, Reports, Settings, Auth). Currently uses `mockData.ts`. | Connect to live FastAPI REST API endpoints using `react-query` / `fetch`. |
| **FastAPI Backend** | `Backend/` | FastAPI, Python 3.10+, Uvicorn, Pydantic v2 | 🟡 Core server running (`main.py` with `/` & `/health` routes). | Add router modules for Detection Upload, Carbon Calculator, Alerts Management, and Analytics. |
| **AI Computer Vision** | `ai-model/` | YOLOv8 (Ultralytics), OpenCV, PyTorch | 🟡 Wrapper in `ai-model/inference/predict.py` with COCO fallback. | Fine-tune YOLOv8 model on FLAME / VisiFire datasets to output dedicated `fire` and `smoke` bounding boxes. |
| **Carbon Engine** | `Carbon-module/` | IPCC Tier-1 & Tier-2 Formulas, Python | 🟢 Core formula implemented in `carbon_calculator.py` with 4 forest presets. | Wire up to real image pixel dimensions, focal length FOV, and weather moisture scaling. |
| **Alert System** | `alerts/` | Python Async, Mock Email & SMS Loggers | 🟢 Console-based visual alert notifier in `notifier.py`. | Integrate real SMTP / Twilio API keys for actual SMS & Email delivery upon High/Critical detections. |
| **Database Layer** | `database/` | MongoDB, Motor Async Engine | 🟢 Pydantic models defined in `models.py` (`FireDetection`, `CarbonFootprintEstimation`, `AlertNotification`). | Write MongoDB seed scripts and persistent CRUD queries for history & analytics. |

---

## 🧮 Mathematical & Scientific Formulations

### 1. IPCC Carbon Emission Formulation
The carbon calculation module estimates greenhouse gas emissions based on Intergovernmental Panel on Climate Change (IPCC) Tier-1 national inventory guidelines:

$$CO_2 \text{ (Metric Tonnes)} = A \times B \times C \times E \times 0.001$$

Where:
- $A$ = Burned Area in **Hectares (ha)** ($1 \text{ ha} = 10,000 \text{ m}^2$)
- $B$ = Biomass Density in **Tonnes of Dry Matter per Hectare (t/ha)**
- $C$ = Combustion Factor (Fraction of biomass consumed: $0.0 \text{ to } 1.0$)
- $E$ = Emission Factor (Grams of $CO_2$ emitted per kg of dry matter burned, $\text{g/kg}$)
- $0.001$ = Conversion multiplier to Metric Tonnes

#### IPCC Forest Preset Standards:
- **Tropical Rainforest**: Biomass Density = $250.0 \text{ t/ha}$, Combustion Factor = $0.50$, Emission Factor = $1580.0 \text{ g/kg}$
- **Temperate Forest**: Biomass Density = $150.0 \text{ t/ha}$, Combustion Factor = $0.45$, Emission Factor = $1560.0 \text{ g/kg}$
- **Boreal Forest**: Biomass Density = $90.0 \text{ t/ha}$, Combustion Factor = $0.40$, Emission Factor = $1560.0 \text{ g/kg}$
- **Savannah / Shrubland**: Biomass Density = $20.0 \text{ t/ha}$, Combustion Factor = $0.72$, Emission Factor = $1610.0 \text{ g/kg}$

### 2. Spatial Bounding Box to Ground Area Conversion
To calculate burned area from a 2D optical frame:

$$\text{Box Width (m)} = \text{Normalized Width} \times \text{FOV Width (m)}$$
$$\text{Box Height (m)} = \text{Normalized Height} \times \text{FOV Height (m)}$$
$$\text{Burned Area (ha)} = \frac{\text{Box Width (m)} \times \text{Box Height (m)}}{10,000}$$

---

## 🔑 Key Engineering Challenges & Solutions

1. **Frame Sampling Optimization**:
   - *Problem*: Inference on every video frame (30 FPS) at 640x640 resolution causes high CPU/GPU load.
   - *Solution*: Implement **1 FPS keyframe extraction** for AI processing while letting HTML5 video play smoothly on the client.

2. **False Positive Suppression (Smoke vs. Fog/Clouds)**:
   - *Problem*: Mountain fog and clouds look visually similar to white smoke plumes.
   - *Solution*: Set multi-frame confidence thresholding ($\ge 0.75$) combined with relative humidity checks from OpenWeather API (low humidity + high temperature increases smoke confidence score).

3. **Geospatial GIS Telemetry**:
   - *Problem*: Translating drone GPS telemetry into Leaflet map overlays.
   - *Solution*: Standardize all spatial data using GeoJSON format: `[latitude, longitude]`.
---

## 🗺️ Step-by-Step Development Workflow

### Phase 1: Backend API Expansion & Database Persistence
- [ ] Create FastAPI router modules in `Backend/app/routers/`:
  - `detection.py`: Endpoint `/api/v1/detect` for image upload and YOLO inference.
  - `carbon.py`: Endpoint `/api/v1/carbon/calculate` for custom IPCC estimations.
  - `alerts.py`: Endpoints `/api/v1/alerts` to retrieve active/resolved emergency warnings.
  - `analytics.py`: Endpoint `/api/v1/analytics/summary` for aggregate CO2 & fire counters.
- [ ] Register all routers inside `Backend/main.py`.

### Phase 2: AI Model Fine-Tuning Setup
- [ ] Prepare FLAME / VisiFire dataset formatted in YOLO structure (`images/train`, `labels/train`).
- [ ] Create dataset YAML configuration `ai-model/datasets/fire_smoke.yaml`.
- [ ] Run YOLOv8 training script:
  ```bash
  yolo detect train data=ai-model/datasets/fire_smoke.yaml model=yolov8n.pt epochs=50 imgsz=640
  ```
- [ ] Save output weights to `ai-model/models/yolov8n_fire.pt`.

### Phase 3: Connect Frontend React App to Live APIs
- [ ] Create API client service in `frontend/src/services/api.ts`.
- [ ] Replace static `mockData.ts` with live backend API calls in:
  - `FireDetectionPage.tsx`
  - `DashboardPage.tsx`
  - `LiveMonitoringPage.tsx`
  - `CarbonPage.tsx`
  - `AlertsPage.tsx`

### Phase 4: Weather & Telemetry Integration
- [ ] Add `OPENWEATHER_API_KEY` configuration in `.env`.
- [ ] Integrate real-time wind speed, temperature, and relative humidity into fire risk scoring.

### Phase 5: Defense Documentation & Presentation
- [ ] Generate comprehensive final capstone report PDF.
- [ ] Prepare system demo slides and live presentation workflow.

---

## 👥 Team & Responsibilities Breakdown

- **Vedashri (Project Lead)**: Lead Architect, Frontend Dashboard development, Leaflet GIS mapping integration, project documentation.
- **Gaurav**: Dataset collection (FLAME, VisiFire, NASA FIRMS), data cleaning, and image preprocessing pipelines.
- **Amar**: YOLOv8 model fine-tuning, hyperparameter optimization, and class configuration for fire/smoke detection.
- **Sujal**: FastAPI backend services, MongoDB schemas, and API-to-Model integration.
