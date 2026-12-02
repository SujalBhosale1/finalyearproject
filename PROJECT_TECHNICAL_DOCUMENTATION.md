# AI-Based Forest Fire Detection System with Carbon Footprint Impact Analysis
### Complete Technical Architecture, Model Inventory, Datasets & System Reference

---

## 1. Project Overview & Core Purpose

**AI-Based Forest Fire Detection System with Carbon Footprint Impact Analysis** is a 5-stage end-to-end wildfire surveillance, explainable AI (XAI), multimodal sensor fusion, live NASA satellite monitoring, and atmospheric $\text{CO}_2$ quantification platform.

Unlike conventional fire detection projects that stop after drawing a bounding box, this system solves **five linked problems**:
1. **Real-Time Fire & Smoke Object Detection** on optical/UAV images using fine-tuned YOLO detectors (`yolo11n_fire.pt` and `yolov8n_fire.pt`).
2. **Visual Explainability (XAI)** via a spatial Gaussian + thermal HSV saliency heatmap overlay alongside bounding boxes (`gradcam.py`).
3. **False-Positive Suppression (Multimodal Fusion)** by cross-checking camera detections against real-time environmental Fire Risk Index (FRI) telemetry (`fusion_engine.py`).
4. **Live Global Satellite & Weather Telemetry** using **NASA FIRMS** thermal hotspots (`VIIRS NOAA-20/21`, `MODIS`) and **Open-Meteo** live ground weather feeds (`satellite.py`).
5. **Biome-Aware Carbon Footprint Quantification & Dispatch** computing greenhouse gas emissions ($\text{t CO}_2$) using Seiler–Crutzen **Equation (1)**, real-world EPA/IPCC equivalencies, severity classification, and automated agency alert/audit report generation (`carbon_calculator.py`, `notifier.py`, `reports.py`).

---

## 2. Complete Inventory of All AI/ML Models & Their Exact Roles

Every `.pt` and `.h5` file in this repository has a distinct role:

### Summary Matrix

| Model / Module File | Architecture / Type | Status in Live Pipeline | Exact Purpose & Role |
| :--- | :--- | :---: | :--- |
| **`AI-ForestFire-CarbonAnalysis/ai-model/models/yolo11n_fire.pt`** | **YOLO11n** (101 fused layers, `2,583,127` params, `6.3 GFLOPs`) | **ACTIVE DEFAULT** (`Backend/app/config.py`) | Primary real-time 5-class object detector (`Heavy smoke`, `Large fire`, `Low smoke`, `Medium fire`, `Small fire`) used by `/api/v1/detections/upload` and `/api/v1/detect`. Selected as default for higher Precision (`0.5025`) and mAP@0.5 (`0.3932`). |
| **`AI-ForestFire-CarbonAnalysis/ai-model/models/yolov8n_fire.pt`** | **YOLOv8n** (73 fused layers, `3,006,623` params, `8.1 GFLOPs`) | **BASELINE A** (Trained & Saved) | Secondary custom-trained YOLO detector on the same 5 wildfire classes. Used for Paper **Table IV** head-to-head comparison and higher single-frame GPU throughput (`194.7 FPS` inference / `123.1 FPS` e2e). |
| **`AI-ForestFire-CarbonAnalysis/ai-model/models/fire_classifier.pt`** | **FireBinaryCNN** (3 Conv2d + BatchNorm2d + ReLU + MaxPool2d blocks + 2 Linear layers with `Dropout(0.3)`, `8.49 MB`) | **STANDALONE / BENCHMARK MODEL** (`train_classifier.py`) | Binary aerial UAV classifier (`Fire` vs `No_Fire`) trained on `128×128` RGB frames from the **FLAME** drone dataset (`8,000` balanced images). Used for aerial classification experiments; not loaded directly in `predict.py`. |
| **`AI-ForestFire-CarbonAnalysis/ai-model/inference/gradcam.py`** | Spatial Gaussian + HSV Flame Saliency Overlay (`OpenCV`) | **ACTIVE IN PIPELINE** | Generates side-by-side `annotated_*` bounding-box frames and `gradcam_*` JET-colormap thermal saliency overlays (40% heatmap blend over 60% optical frame) inside `uploads/`. *(Note: uses bounding-box Gaussian + HSV `[0–35]` hue fire-mask fusion rather than backward PyTorch gradients).* |
| **`AI-ForestFire-CarbonAnalysis/ai-model/models/yolo11n.pt`** | Stock COCO-pretrained YOLO11n (`5.61 MB`, 80 classes) | **BASE WEIGHTS** | Starting transfer-learning checkpoint for training `yolo11n_fire.pt`. |
| **`AI-ForestFire-CarbonAnalysis/ai-model/models/yolov8n.pt`** | Stock COCO-pretrained YOLOv8n (`6.55 MB`, 80 classes) | **BASE WEIGHTS / FALLBACK** | Starting transfer-learning checkpoint for training `yolov8n_fire.pt`, and disk fallback in `predict.py` if custom weights are absent. |
| **`ML_Models/Flame/Xception_saved_weights.h5`** | Keras Xception (`275.85 MB`) + `Xception_saved_model.json` | **EXTERNAL ARCHIVE** | Pre-packaged reference weights distributed with the external FLAME dataset archive. Unused by the FastAPI/PyTorch runtime. |

---

## 3. Verified Model Training, Hardware & Benchmark Performance (Paper Table IV)

### 3.1 Documented Hardware & Software Environment
* **GPU**: NVIDIA GeForce RTX 4050 Laptop GPU (`6140 MiB` / `6.44 GB` VRAM)
* **CPU**: Intel64 Family 6 Model 183 Stepping 1 (GenuineIntel)
* **Python / Frameworks**: Python `3.12.10`, PyTorch `2.6.0+cu124`, CUDA `12.4`, Ultralytics `8.4.91`, OpenCV `5.0.0`

### 3.2 Object Detection Dataset (`fire_smoke_dataset.yaml`)
* **Source Directory**: `ML_Models/forest fire.v10-v3-advanced-augmentation.yolov11`
* **Splits**:
  * **Train**: `2,892` images (`2,892` label files, 42 background frames)
  * **Validation**: `204` images (`573` labeled instances, 2 background frames)
  * **Held-Out Test**: `208` images (`609` labeled instances, 2 background frames)
* **5 Raw Classes $\rightarrow$ Unified Pipeline Taxonomy (`predict.py`)**:
  * `Large fire`, `Medium fire`, `Small fire` $\rightarrow$ mapped to **`fire`**
  * `Heavy smoke`, `Low smoke` $\rightarrow$ mapped to **`smoke`**
* **Training Hyperparameters**: `epochs = 50` max with `EarlyStopping(patience = 10)`, `batch = 16`, `imgsz = 640`, `optimizer = AdamW (lr0=0.001111, momentum=0.9)`, `amp = True`, mosaic + flip/HSV/scale augmentations.

### 3.3 Table IV — Head-to-Head Evaluation on Held-Out Test Split (208 Images, 609 Instances)

| Model Variant | Params / GFLOPs | Best Epoch *(Stopped)* | Precision (`P`) | Recall (`R`) | F1 (`2PR/(P+R)`) | `mAP@0.5` | `mAP@0.5:0.95` | Latency (`inf / e2e`) | FPS (`inf / e2e`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Baseline A: YOLOv8n** (`yolov8n_fire.pt`) | 3.01M / 8.1G | 13 *(23)* | 0.3908 | **0.4300** | 0.4095 | 0.3734 | 0.1690 | **5.14 / 8.12 ms** | **194.7 / 123.1** |
| **Baseline B: YOLO11n** (`yolo11n_fire.pt`) ⭐ **Active** | **2.58M / 6.3G** | 22 *(32)* | **0.5025** | 0.3968 | **0.4434** | **0.3932** | **0.1798** | 7.73 / 10.81 ms | 129.3 / 92.5 |

*Notes: Validation-split best scores were `P=0.497, R=0.429, mAP@0.5=0.424, mAP@0.5:0.95=0.204` for YOLOv8n and `P=0.493, R=0.452, mAP@0.5=0.452, mAP@0.5:0.95=0.235` for YOLO11n. Single-image latency (`batch=1`) was averaged over 100 test images after 10 warmup runs with `torch.cuda.synchronize()`.*

#### Per-Class Test Split Performance (`mAP@0.5` / `mAP@0.5:0.95`)

| Class (`609` instances total) | Test Instances | YOLOv8n (`P` / `R` / `mAP@0.5`) | YOLO11n (`P` / `R` / `mAP@0.5`) |
| :--- | :---: | :---: | :---: |
| **Small fire** | 311 | 0.495 / **0.678** / 0.602 | **0.666** / **0.678** / **0.646** |
| **Large fire** | 61 | 0.426 / **0.541** / 0.462 | **0.584** / 0.492 / **0.503** |
| **Heavy smoke** | 91 | 0.432 / **0.582** / **0.461** | **0.545** / 0.418 / 0.437 |
| **Low smoke** | 95 | 0.351 / **0.250** / **0.214** | **0.403** / 0.200 / 0.200 |
| **Medium fire** | 51 | 0.250 / 0.098 / 0.128 | **0.316** / **0.196** / **0.179** |

### 3.4 Balanced FLAME Binary CNN Benchmark (`fire_classifier.pt`)
* **Dataset**: `ML_Models/Flame` (`25,018` `Fire` + `14,357` `No_Fire` train; `5,137` `Fire` + `3,480` `No_Fire` = `8,617` full held-out test).
* **Training Setup** (`train_classifier.py`): Stratified balanced sampling (`4,000 Fire + 4,000 No_Fire = 8,000` shuffled images), `128×128` input, `RandomHorizontalFlip`, ImageNet normalization, Adam (`lr=0.001`), `CrossEntropyLoss`, `batch_size=32`, `epochs=10`.
* **Measured Performance**:
  * **Balanced Training Accuracy**: `99.31%` (Epoch 10)
  * **Full FLAME Test Set (`8,617` images)**: **`58.05%` Accuracy**, Precision = `0.6605`, Recall = `0.6097` (`TP = 3,132`, `FP = 1,610`, `TN = 1,870`, `FN = 2,005`).
  * **Engineering Interpretation**: Demonstrates strong in-flight feature learning (`99.31%`) alongside real-world cross-flight domain shift (`58.05%`) because FLAME's `Training` and `Test` splits originate from distinct drone flights and lighting conditions.

---

## 4. Analytical & Mathematical Engines (Non-Neural Components)

### 4.1 Multimodal Fusion & Canadian FWI / Fire Risk Index (`Backend/app/services/fusion_engine.py`)

1. **Fire Risk Index (FRI, `0–100` scale)** computed from Ambient Temperature $T$ ($^\circ\text{C}$), Relative Humidity $H$ ($\%$), and Wind Speed $W$ ($\text{km/h}$):
   * Temperature Score (`0–35`): $\text{clamp}\left(\frac{T - 15}{45 - 15} \times 35,\ 0,\ 35\right)$
   * Humidity Score (`0–40`): $\text{clamp}\left(\frac{80 - H}{80 - 15} \times 40,\ 0,\ 40\right)$
   * Wind Score (`0–25`): $\text{clamp}\left(\frac{W}{50} \times 25,\ 0,\ 25\right)$
   * $\text{FRI} = \text{TempScore} + \text{HumidityScore} + \text{WindScore}$
   * **Risk Bands**: `EXTREME` ($\ge 70.0$), `HIGH` ($45.0–69.9$), `MODERATE` ($25.0–44.9$), `LOW` ($< 25.0$).

2. **4-State Cross-Source Decision Matrix**:
   * **High Vision Confidence (`max_confidence >= 0.75`)** $\rightarrow$ `CONFIRMED_FIRE` (`IMMEDIATE` dispatch).
   * **Moderate Vision Confidence (`0.35 <= max_confidence < 0.75`)**:
     * If `FRI >= 45.0` or `sensor_anomaly=True` $\rightarrow$ `CONFIRMED_FIRE` (`ELEVATED` dispatch — corroborated by weather/IoT).
     * Else $\rightarrow$ `LIKELY_FALSE_POSITIVE` (`STANDBY` — suppressed as benign-weather optical false alarm).
   * **No Visual Detection + Sensor Anomaly (`sensor_anomaly=True`)** $\rightarrow$ `SENSOR_ONLY_ANOMALY` (`ROUTINE` UAV dispatch).
   * **Otherwise** $\rightarrow$ `ALL_CLEAR` (`NONE`).

### 4.2 Carbon Footprint Engine (`Carbon-module/carbon_calculator.py`)

* **Optical Burned Area Calibration** (`estimate_burned_area_from_bbox`):
  * Uses default drone/camera ground FOV of `250m × 250m` (`6.25 ha` full frame), enforcing a minimum effective bounding-box fraction of `0.18` when fire/smoke is detected:
    $$A\ (\text{ha}) = \frac{(\text{norm\_w} \times 250) \times (\text{norm\_h} \times 250)}{10{,}000}$$
* **Satellite Burned Area Heuristic** (`satellite.py`):
  * $A_{\text{sat}}\ (\text{ha}) = \max(0.5,\ \text{round}(\text{FRP}_{\text{MW}} \times 0.22,\ 2))$
* **Equation (1) Stepwise Derivation**:
  $$\text{CO}_2\ (\text{t}) = A \times B \times CF \times Cf \times \left(\frac{44}{12}\right)$$
  1. `Step 1`: $\text{Dry Matter (t)} = A \times B$
  2. `Step 2`: $\text{Biomass Combusted (t)} = \text{Dry Matter} \times CF$
  3. `Step 3`: $\text{Carbon Released (t C)} = \text{Biomass Combusted} \times Cf$
  4. `Step 4`: $\text{CO}_2\text{ Released (t)} = \text{Carbon Released} \times \frac{44}{12}$
* **6 Built-In Biome Land-Cover Presets (`ForestBiomassDefaults`)**:

| Preset Key | Biome Name | Biomass $B$ ($\text{t/ha}$) | Combustion Factor ($CF$) | Carbon Fraction ($Cf$) | Emission Ref ($\text{g/kg}$) |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `tropical_dry_forest` | Tropical Dry Forest *(Paper Case Study)* | `180.0` | `0.50` | `0.47` | `1580.0` |
| `tropical_rainforest` | Tropical Rainforest | `250.0` | `0.50` | `0.47` | `1580.0` |
| `temperate_forest` | Temperate Forest | `150.0` | `0.45` | `0.47` | `1560.0` |
| `boreal_forest` | Boreal Forest | `90.0` | `0.40` | `0.47` | `1560.0` |
| `grassland` | Grassland / Low Biomass | `50.0` | `0.70` | `0.47` | `1610.0` |
| `shrubland_savannah` | Shrubland / Savannah | `20.0` | `0.72` | `0.47` | `1610.0` |

* **Environmental Equivalencies**:
  * Passenger cars driven 1 year: $\text{CO}_2 / 4.63$
  * Tree seedlings grown 10 years: $\text{CO}_2 \times 16.5$
  * Homes annual electricity use: $\text{CO}_2 / 7.2$
* **Severity Ranking Rules**:
  * **Critical**: $\text{CO}_2 > 500\ \text{t}$ or $A > 25.0\ \text{ha}$
  * **Medium**: $\text{CO}_2 \ge 50\ \text{t}$ or $A \ge 2.0\ \text{ha}$
  * **Low**: Below Medium thresholds

---

## 5. End-to-End Request Lifecycle (5 Stages in Runtime)

```text
Image Upload / Benchmark Photo (Frontend)
  └─ POST /api/v1/detections/upload (multipart image + lat/lon/forest_type/temp/humidity/wind)
       ├─ [1] Save original image to AI-ForestFire-CarbonAnalysis/uploads/
       ├─ [2] YOLO11n Inference (yolo11n_fire.pt, conf >= 0.25) -> bboxes + classes + confidence
       ├─ [3] XAI Visualization (gradcam.py) -> annotated_<file> + gradcam_<file>
       ├─ [4] Multimodal Fusion (fusion_engine.py) -> FRI (0-100) + CONFIRMED_FIRE / FALSE_POSITIVE
       ├─ [5] Carbon Quantification (carbon_calculator.py) -> burned ha, Eq.(1) steps, cars equiv, severity
       ├─ [6] Alert Dispatch (alerts/notifier.py) -> dashboard, console/email/sms channels
       └─ [7] Persistence (MongoDB Motor if online; graceful in-memory JSON response if offline)
```

---

## 6. Complete Backend Architecture & REST API Reference

**Entrypoint**: `AI-ForestFire-CarbonAnalysis/Backend/main.py` (`FastAPI 1.0.0`, static `/uploads` mount, CORS for Vite `:3000` / `:5173`, async MongoDB lifespan).

| Router File | Method & Endpoint | Function & Purpose |
| :--- | :--- | :--- |
| `main.py` | `GET /` & `GET /health` | Service status, active DB check, router manifest |
| `detection.py` | `POST /api/v1/detections/upload`<br>`POST /api/v1/detect` | Full 5-stage YOLO11n + XAI saliency + Fusion + Carbon + Alert pipeline |
| `detection.py` | `GET /api/v1/detections`<br>`GET /api/v1/detections/{id}` | Paginated detection history and individual detection + carbon + alert join |
| `satellite.py` | `GET /api/v1/satellite/live-hotspots` | Queries **NASA FIRMS** (`/api/area/csv/.../VIIRS_NOAA20_NRT`), caches 180s, sorts by FRP (MW), computes Eq.(1) $\text{CO}_2$ |
| `satellite.py` | `GET /api/v1/satellite/live-weather` | Queries **Open-Meteo** live forecast (`temperature_2m`, `relative_humidity_2m`, `wind_speed_10m`, `wind_direction_10m`) and computes real-time FRI |
| `carbon.py` | `POST /api/v1/carbon/calculate` | Executes Equation (1) with optional custom $B, CF, Cf$ overrides |
| `carbon.py` | `GET /api/v1/carbon/case-study` | Returns Section 7 Bandipur Tropical Dry Forest benchmark ($5.2\ \text{ha} \rightarrow 806.52\ \text{t CO}_2$) |
| `carbon.py` | `GET /api/v1/carbon/presets` | Returns all 6 biome presets and derivation steps |
| `carbon.py` | `GET /api/v1/carbon/history` | Retrieves historical carbon estimations |
| `alerts.py` | `GET /api/v1/alerts`<br>`PATCH /api/v1/alerts/{id}/resolve`<br>`POST /api/v1/alerts/trigger-test` | Manages active/resolved emergency notifications and test dispatches |
| `analytics.py` | `GET /api/v1/analytics/summary` | Aggregates total detections, $\text{CO}_2$ tonnes, burned hectares, and biome breakdown (with seeded demo fallback) |
| `reports.py` | `GET /api/v1/reports` & `POST /api/v1/reports/generate` | Generates and lists certified agency disaster audit reports (`AGY-2026-TDF-040`, etc.) |
| `feedback.py` | `POST /api/v1/feedback/confirm` & `GET /api/v1/feedback/queue` | Operator ground-truth logging (`retraining_feedback` queue) for continuous model retraining |

---

## 7. Database Schemas (`database/connection.py` & `database/models.py`)

* **Database Engine**: MongoDB via async `Motor` (`AsyncIOMotorClient` with `2000ms` fail-fast timeout; `mongodb://localhost:27017`, database `forest_fire_db`).
* **Offline Resilience**: If MongoDB is stopped/unavailable, routers return clean HTTP 200 responses using in-memory calculations and paper-calibrated fallback data without crashing.
* **Collections & Pydantic Models**:
  * `detections` (`FireDetection`, `DetectionItem`, `BoundingBox`)
  * `carbon_estimations` (`CarbonFootprintEstimation`)
  * `alerts` (`AlertNotification`)
  * `agency_reports` (Incident audit documents)
  * `retraining_feedback` (Operator ground-truth queue)

---

## 8. Frontend Architecture (`AI-ForestFire-CarbonAnalysis/frontend/`)

* **Core Stack**: React `18.2.0`, TypeScript, Vite `5.1.4`, Tailwind CSS `3.4.1`, React Router `7.18.2`, TanStack React Query `5.101.4`.
* **Visualization & GIS**: `leaflet` `1.9.4` + `react-leaflet` `4.2.1` (Esri Spaceborne World Imagery tiles, pulsing NASA thermal markers, click-to-inspect live Open-Meteo weather), `recharts` `3.10.1`, `chart.js` `4.4.1`, `lucide-react`, `framer-motion`, `sonner`.
* **Dev Reverse Proxy** (`vite.config.ts`): Proxies `/api` and `/uploads` requests on port `3000` seamlessly to FastAPI on `http://127.0.0.1:8000`.
* **Application Routes** (`src/routes/AppRoutes.tsx`):
  * `/dashboard` (`DashboardPage`) — Executive telemetry overview & KPI summary
  * `/detection` (`FireDetectionPage`) — Optical frame uploader, 81 built-in benchmark sample photos (`public/samples/`), Bounding Box / XAI Saliency / Original toggle, interactive IoT telemetry sliders (Temp, Humidity, Wind, Biome)
  * `/monitoring` (`LiveMonitoringPage` + `LiveMonitoringMap`) — Interactive GIS map with NASA FIRMS VIIRS/MODIS hotspots & live Open-Meteo weather radar
  * `/carbon` (`CarbonPage`) — Interactive Equation (1) calculator & Section 7 case study loader
  * `/analytics` (`AnalyticsPage`) — Emission charts & historical trends
  * `/reports` (`ReportsPage`) — Agency compliance & disaster audit reports
  * `/alerts` (`AlertsPage`) — Emergency hazard dispatch & resolution queue
  * `/settings`, `/landing`, `/login`, `/signup`, `/maintenance`, `/error`

---

## 9. Datasets & Reference Archives (`ML_Models/` & Root Documents)

* **Datasets in `ML_Models/`**:
  * `forest fire.v10-v3-advanced-augmentation.yolov11/` (`2,892` train / `204` val / `208` test images, 5 fire/smoke classes)
  * `Flame/` (`25,018` Fire + `14,357` No_Fire UAV training; `8,617` test images)
  * `benchmark_testPhotos/` & `frontend/public/samples/` (`81` wildfire benchmark images used in web demo gallery)
  * `bowfire/` (BoWFire benchmark optical images), `fire-dataset/`, `Forest Fire.v8i.yolov11/`, `no fire images/` (negative samples), `ForestGuard-AI/` (YOLOv11 pipeline reference archive)
* **Research & Report Documents**:
  * `ICAI4SG_Research Paper-40.pdf` — Published conference research paper
  * `Forest_Fire_IEEE_Paper_Final_26_.pdf` — Selected literature & evaluation protocol IEEE paper (defines Table IV & Fig. 3)
  * `Project_Report_Appendices.pdf` & `Project_Report_Appendices.md` (mirrored to `AI-ForestFire-CarbonAnalysis/Appendices.pdf`) — Single-page B.Tech project report appendices

---

## 10. Dependencies & Verification Commands

### Core Python Packages (`requirements.txt` + CUDA 12.4)
`fastapi`, `uvicorn[standard]`, `ultralytics` (`8.4.91`), `torch` (`2.6.0+cu124`), `torchvision`, `opencv-python` (`5.0.0`), `numpy`, `pandas`, `motor`, `pymongo`, `pydantic`, `pydantic-settings`, `python-dotenv`, `python-multipart`, `jinja2`, `matplotlib`, `shap`, `pytest`, `httpx`, `pillow`.

### Verification Status
Running `python -m pytest tests -v` in `AI-ForestFire-CarbonAnalysis/` with `PYTHONPATH` set executes `tests/test_backend_api.py` (**14/14 PASSED in 8.38s** with `yolo11n_fire.pt` active).
