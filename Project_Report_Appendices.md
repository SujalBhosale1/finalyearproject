# APPENDICES

### A.1 PROJECT DIRECTORY STRUCTURE
```text
AI-ForestFire-CarbonAnalysis/
|-- ai-model/          # Custom YOLO11n_fire (Active) & YOLOv8n_fire (RTX 4050 GPU), FLAME CNN, Saliency XAI
|-- alerts/            # Multi-channel emergency notification dispatch (Email, SMS, Agency Webhook)
|-- Backend/           # FastAPI REST service (detect, satellite/live-hotspots, live-weather, carbon, alerts, reports)
|-- Carbon-module/     # Biome-specific Seiler-Crutzen Equation (1) carbon quantification engine
|-- database/          # MongoDB async connection client (Motor) and Pydantic ODM schemas
|-- frontend/          # React 18 + Vite + Tailwind CSS operations center and NASA FIRMS GIS radar
|-- tests/             # Automated test suite (test_backend_api.py - 14/14 passing)
|-- uploads/           # Persisted optical frames, annotated bounding boxes & saliency heatmaps
`-- requirements.txt   # Environment dependencies (FastAPI, Ultralytics, PyTorch CUDA 12.4)
```

---

### A.2 IMPORTANT CONFIGURATION PARAMETERS

**1. Core System Settings & Thresholds**
* **Active Inference Model & Resolution**: Custom Fine-Tuned YOLO11n (`yolo11n_fire.pt`), 640×640 px input (`2.58M` params, `6.3` GFLOPs).
* **Detection Thresholds**: Confidence Threshold = `0.25`, NMS IoU Threshold = `0.45`, Temporal Persistence = `3 consecutive frames`.
* **Database & External Endpoints**: MongoDB = `mongodb://localhost:27017/forest_fire_db` | API Host = `http://127.0.0.1:8000` | NASA FIRMS (`VIIRS_NOAA20_NRT`) + Open-Meteo.

**2. Biome Carbon Coefficients & Derivation Constants**
Carbon release is computed via: $\text{CO}_2\ (\text{tonnes}) = A \times B \times CF \times Cf \times (44/12)$
* $Cf$ (Carbon fraction in dry biomass) = `0.47` | Molecular conversion factor = `44 / 12 ≈ 3.667`
* **Severity Threshold**: $\ge 500\ \text{t CO}_2$ (Critical), $\ge 50\ \text{t CO}_2$ (Medium), $< 50\ \text{t CO}_2$ (Low)

| Biome Key / Ecosystem | Biomass Density $B$ (t/ha) | Combustion Factor ($CF$) | Carbon Fraction ($Cf$) | $\text{CO}_2$ Emission Ref (g/kg) |
| :--- | :---: | :---: | :---: | :---: |
| **Tropical Dry Forest (Case Study)** | **180.0** | **0.50** | **0.47** | **1580.0** |
| **Tropical Rainforest / Dense Canopy** | 250.0 | 0.50 | 0.47 | 1580.0 |
| **Temperate Mixed Deciduous/Pine** | 150.0 | 0.45 | 0.47 | 1560.0 |
| **Boreal Coniferous Forest** | 90.0 | 0.40 | 0.47 | 1560.0 |
| **Grassland / Low Biomass Savannah** | 50.0 | 0.70 | 0.47 | 1610.0 |

---

### A.3 REAL TRAINED MODEL EVALUATION & TEST EVIDENCE

**1. Custom Wildfire Detection Baselines (2,892 Train / 204 Val / 208 Held-Out Test Images, 609 Test Instances)**
* **Hardware & Software**: NVIDIA GeForce RTX 4050 Laptop GPU (6 GB VRAM), CUDA `12.4`, PyTorch `2.6.0+cu124`, Ultralytics `8.4.91`.
* **Table IV Benchmark (5 Classes: Heavy smoke, Large fire, Low smoke, Medium fire, Small fire; `epochs=50, patience=10`)**:
  * **Baseline A — YOLOv8n (`yolov8n_fire.pt`, stopped Ep 23, best Ep 13)**: `P = 0.3908` | `R = 0.4300` | `F1 = 0.4095` | `mAP@0.5 = 0.3734` | `mAP@0.5:0.95 = 0.1690` | Latency: `5.14 ms` inf (`8.12 ms` e2e) | **194.7 FPS** (`123.1 FPS` e2e).
  * **Baseline B — YOLO11n (`yolo11n_fire.pt`, Active Default, stopped Ep 32, best Ep 22)**: **`P = 0.5025`** | `R = 0.3968` | **`F1 = 0.4434`** | **`mAP@0.5 = 0.3932`** | **`mAP@0.5:0.95 = 0.1798`** | Latency: `7.73 ms` inf (`10.81 ms` e2e) | **129.3 FPS** (`92.5 FPS` e2e).
* **Balanced FLAME UAV Binary CNN (`fire_classifier.pt`)**: Trained 10 epochs on `8,000` balanced images (`4,000 Fire + 4,000 No_Fire`, `99.31%` train acc); full `8,617`-image held-out FLAME test split (`5,137 Fire + 3,480 No_Fire`): **Acc = `58.05%`** (`P = 0.6605, R = 0.6097 | TP=3132, FP=1610, TN=1870, FN=2005` under cross-flight domain shift).

**2. Integration Testing & Paper Benchmark Verification**
* **Automated PyTest Suite (`python -m pytest tests -v`)**: **14 Passed / 0 Failed (`100%` Pass Rate in `10.98s`)**, including live NASA FIRMS active fire hotspots and Open-Meteo live ground weather telemetry.
* **Section 7.2 Research Paper Worked Example**: Tropical Dry Forest ($A = 5.2\ \text{ha}$, $B = 180\ \text{t/ha}$, $CF = 0.50$, $Cf = 0.47$):
  * **Step 1 (Dry Matter)**: $5.2 \times 180 = \mathbf{936.0\ \text{t}}$ | **Step 2 (Combusted Biomass)**: $936 \times 0.5 = \mathbf{468.0\ \text{t}}$
  * **Step 3 (Carbon)**: $468 \times 0.47 = \mathbf{219.96\ \text{t C}}$ | **Step 4 ($\text{CO}_2$ Released)**: $219.96 \times (44/12) = \mathbf{806.52\ \text{tonnes CO}_2}$ (`174` passenger vehicles/year $\rightarrow$ Automated **Critical Severity Dispatch**).
