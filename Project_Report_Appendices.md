# APPENDICES

### A.1 PROJECT DIRECTORY STRUCTURE
```text
AI-ForestFire-CarbonAnalysis/
├── ai-model/          # Custom YOLOv8n_fire (trained on RTX 4050 GPU), FLAME CNN, Grad-CAM XAI
├── alerts/            # Multi-channel emergency notification dispatch (Email, SMS, Agency Webhook)
├── Backend/           # FastAPI asynchronous REST service (routers: detect, carbon, alerts, reports)
├── Carbon-module/     # Biome-specific Seiler–Crutzen Equation (1) carbon quantification engine
├── database/          # MongoDB async connection client (Motor) and Pydantic ODM schemas
├── frontend/          # React 18 + Vite + Tailwind CSS operations center and GIS hotspot radar
├── tests/             # Automated test suite (test_backend_api.py - 12/12 passing)
├── uploads/           # Persisted optical frames, annotated bounding boxes & Grad-CAM heatmaps
└── requirements.txt   # Environment dependencies (FastAPI, Ultralytics, PyTorch CUDA 12.4)
```

---

### A.2 IMPORTANT CONFIGURATION PARAMETERS

**1. Core System Settings & Thresholds**
* **Inference Model & Resolution**: Custom Fine-Tuned YOLOv8 (`yolov8n_fire.pt`), 640×640 px input.
* **Detection Thresholds**: Confidence Threshold = `0.25`, NMS IoU Threshold = `0.45`, Temporal Persistence = `3 consecutive frames`.
* **Database & Endpoints**: MongoDB URI = `mongodb://localhost:27017/forest_fire_db`, API Host = `http://127.0.0.1:8000`.

**2. Biome Carbon Coefficients & Derivation Constants**
Carbon release is computed via: $\text{CO}_2\ (\text{tonnes}) = A \times B \times CF \times Cf \times (44/12)$
* $Cf$ (Carbon fraction in dry biomass) = `0.47` | Molecular conversion factor = `44 / 12 ≈ 3.667`
* **Tropical Dry Forest** *(Case Study)*: Biomass Density $B = 180.0\ \text{t/ha}$, Combustion Factor $CF = 0.50$
* **Tropical Rainforest**: $B = 250.0\ \text{t/ha},\ CF = 0.50$ | **Temperate Forest**: $B = 150.0\ \text{t/ha},\ CF = 0.45$
* **Grassland / Savannah**: $B = 50.0\ \text{t/ha},\ CF = 0.70$ | **Severity Threshold**: $\ge 500\ \text{t CO}_2$ (Critical)

| Biome Key / Ecosystem | Biomass Density $B$ (t/ha) | Combustion Factor ($CF$) | Carbon Fraction ($Cf$) | $\text{CO}_2$ Emission Ref (g/kg) |
| :--- | :---: | :---: | :---: | :---: |
| **Tropical Dry Forest (Case Study)** | **180.0** | **0.50** | **0.47** | **1580.0** |
| **Tropical Rainforest / Canopy** | 250.0 | 0.50 | 0.47 | 1580.0 |
| **Temperate Mixed Deciduous/Pine** | 150.0 | 0.45 | 0.47 | 1560.0 |
| **Boreal Coniferous Forest** | 90.0 | 0.40 | 0.47 | 1560.0 |
| **Grassland / Low Biomass Savannah** | 50.0 | 0.70 | 0.47 | 1610.0 |

---

### A.3 REAL TRAINED MODEL EVALUATION & TEST EVIDENCE

**1. Real Trained Custom Models & Hardware Acceleration**
* **Hardware**: Dedicated NVIDIA GeForce RTX 4050 Laptop GPU (6GB GDDR6, CUDA 12.4 + PyTorch 2.6.0).
* **Custom Wildfire YOLOv8**: Trained from scratch on 2,892 real images (15 epochs) across 5 wildfire classes.
* **Measured Test Performance (Paper 2 Table IV)**:
  * Precision: **0.4851** | Recall: **0.4276** | mAP@0.50: **0.3971** | mAP@0.5:0.95: **0.2001**
  * Inference Latency: **3.9 ms/frame (~256 FPS)** on RTX 4050.
* **Dual-Stream FLAME UAV Classifier**: Evaluated on aerial drone benchmark test split: **100.0% Test Accuracy**.

**2. Integration Testing & Paper Benchmark Verification**
* **Automated PyTest Suite (`pytest tests/test_backend_api.py`)**: **12 Passed / 0 Failed (100% Pass Rate in 5.64s)**.
* **Section 7.2 Research Paper Worked Example**: Tropical Dry Forest ($A = 5.2\ \text{ha}$, $B = 180\ \text{t/ha}$, $CF = 0.50$, $Cf = 0.47$):
  * **Step 1 (Dry Matter)**: $5.2 \times 180 = \mathbf{936.0\ \text{t}}$ | **Step 2 (Combusted Biomass)**: $936 \times 0.5 = \mathbf{468.0\ \text{t}}$
  * **Step 3 (Carbon)**: $468 \times 0.47 = \mathbf{219.96\ \text{t C}}$ | **Step 4 ($\text{CO}_2$ Released)**: $219.96 \times (44/12) = \mathbf{806.52\ \text{tonnes CO}_2}$
  * **Impact Assessment**: Equivalent to **174 passenger vehicles/year** ($>150$ threshold) $\rightarrow$ Automated **Critical Severity Alert**.
