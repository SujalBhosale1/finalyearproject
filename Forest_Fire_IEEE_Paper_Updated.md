# AI-Based Forest Fire Detection System with Carbon Footprint Impact Analysis

**Implementation & Empirical Evaluation Edition (100% Aligned with Codebase)**  
*Department of Computer Science and Business Systems, JSPM’s Rajarshi Shahu College of Engineering, Pune, India*

---

## Abstract

Forest fires destroy ecosystems, threaten biodiversity, and release large stocks of terrestrial carbon into the atmosphere. Camera-based deep-learning detectors can identify early flames and smoke plumes in real time, yet visual object detection alone neither measures burned ground area nor filters non-forest thermal anomalies such as agricultural burning or urban industrial heat. This paper presents an implemented end-to-end wildfire monitoring and carbon-accounting system that couples calibrated `YOLO11n` / `YOLOv8n` visual detection and convolutional feature explainability (**EigenCAM**) with multi-frame temporal persistence filtering, meteorological Fire Risk Index (FRI) verification, **4-Gate Forest-Only Geofencing** over live **NASA FIRMS VIIRS** satellite telemetry, and IPCC mass-balance CO₂ emissions estimation with first-order uncertainty propagation. To preserve physical validity, uncalibrated camera feeds remain strictly `detection_only` without fabricating area or CO₂ figures, while calibrated detections report bounded emission ranges ($\pm 29.4\%$ relative uncertainty). Evaluated on the held-out Roboflow Forest Fire v10 test split (208 images, 609 instances), the active `YOLO11n` detector achieves `mAP@0.5 = 0.3932`, `Precision = 0.5025`, `Recall = 0.3968`, and `7.73 ms` inference latency (`129.3 FPS`) on an RTX 4050 Laptop GPU, while live FastAPI and React integration tests verify `19/19` API contracts including `3`-of-`5` temporal confirmation and forest-only satellite filtering (`2,797` raw South Asia VIIRS hotspots filtered to `437` confirmed forest-zone events).

**Index Terms**—forest fire detection, YOLO11n, YOLOv8n, EigenCAM, temporal persistence, burned area, carbon dioxide emissions, NASA FIRMS VIIRS, forest-only geofencing, FastAPI.

---

## I. Introduction

Vegetation fires convert terrestrial biomass carbon into carbon dioxide ($\text{CO}_2$) and other trace gases. Global inventories built from burned area, biomass density, and combustion completeness—such as Seiler and Crutzen [1] and GFED5 [2]—operate at regional to global scales, and therefore cannot provide immediate incident-level environmental estimates from local optical cameras or automated alerts.

Operational fire monitoring draws upon complementary observation channels. Spaceborne active-fire products distributed through NASA FIRMS report thermal anomalies from MODIS and VIIRS sensors [3], subject to orbital revisit cycles, cloud obstruction, and spurious non-wildfire detections over settlements or agricultural residue burning. Ground weather and wireless sensor networks provide local meteorological context, though hardware faults or sensor drift motivate multi-source corroboration [4]. Optical deep learning has advanced early flame and smoke recognition through explainable CNNs [5] and lightweight YOLO variants [6].

This implementation addresses four practical gaps observed in standalone fire detectors:
1. **Task Separation & Spatial Discipline**: Bounding boxes in pixel space are not hectares of burned forest; uncalibrated frames are gated to `detection_only` without emitting fabricated carbon estimates.
2. **Temporal & Multimodal False-Positive Filtering**: Transient glare, clouds, or fog are suppressed via sequential $k$-of-$n$ temporal persistence gating (`3/5` frames at $\tau_c = 0.25$) combined with meteorological Fire Risk Index (FRI) corroboration.
3. **Forest-Only Satellite Verification**: Raw NASA FIRMS VIIRS hotspots are screened through a **4-Gate Forest-Only Geofencing Engine** so alerts target designated forest reserves while excluding human habitations and agricultural plains.
4. **End-to-End Traceable System & Empirical Benchmarks**: All system modules—`YOLO11n` (`yolo11n_fire.pt`) and `YOLOv8n` (`yolov8n_fire.pt`) detectors, PyTorch forward-hook EigenCAM saliency overlays, FastAPI orchestration, MongoDB persistence with offline fallback, React/TypeScript/Leaflet dashboard, and IPCC Eq. (1)/(7) emissions bounds—are implemented, tested (`19/19` automated pytest cases), and benchmarked.

---

## II. Related Work

### A. Camera-Based Fire and Smoke Detection
Single-stage detectors formulate object localization and classification as one regression pass over pixel grids [7], making lightweight architectures well suited to edge and near-real-time monitoring [6], [13]. Alam et al. introduced FireNet-CNN alongside VGG16, VGG19, and Inception V3 with Grad-CAM/saliency explainability and synthetic Stable Diffusion augmentation, highlighting class imbalance and domain shift as persistent failure modes [5].

### B. Ensemble and Sensor-Based Approaches
Ensemble methods reduce single-model variance for fire risk prediction [8], [20]. Haque and Soliman combined transformer autoencoders, Isolation Forest, and XGBoost to separate benign readings from hardware faults and intrusions in forestry wireless sensor networks [4], motivating cross-verification between visual detectors and environmental telemetry rather than relying blindly on isolated sensor spikes.

### C. Satellite Products and Emissions Inventories
NASA FIRMS provides near-real-time VIIRS (375 m) and MODIS (1 km) active thermal anomalies [3], whereas Collection 6 MODIS burned-area products map ground scars at 500 m resolution [9] and GFED5 aggregates regional emissions [2]. Following Seiler and Crutzen [1], carbon release scales multiplicatively across burned area, fuel biomass density, combustion completeness, and $\text{CO}_2$ emission factor.

| Task Category | Primary Focus | Representative Studies |
| :--- | :--- | :--- |
| Camera / UAV Vision Detection | Real-time bounding-box & classification (`YOLO`, CNN, XAI) | [5], [6], [7], [11], [12], [13], [17], [18], [22], [29], [31], [32] |
| Sensor & Environmental Fusion | Meteorological & WSN anomaly/risk prediction | [4], [8], [14], [16], [19], [20], [21], [24], [25], [26], [27] |
| Satellite Thermal & Burned Area | Spaceborne hotspot detection, burned-area mapping & SAR | [3], [9], [15], [23], [28], [30] |
| Biomass Emissions Inventories | Mass-balance carbon & $\text{CO}_2$ flux estimation | [1], [2] |

**Table I.** *Cited literature grouped by operational task.*

---

## III. Implemented System Architecture and Decision Flow

### A. Separation of Tasks
Visual fire/smoke detection identifies *what* appears in camera pixel coordinates (`fire`, `smoke`). Spaceborne VIIRS detection identifies coarse 375 m thermal anomalies during satellite overpasses [3]. Burned-area estimation requires physical spatial scaling (`fov_width_m`, `fov_height_m`, or georeferenced masks), and carbon estimation maps that area through IPCC biome parameters. Each stage exposes explicit provenance and uncertainty instead of conflating visual box size with atmospheric emissions.

### B. Implemented 5-Stage Pipeline Architecture
Fig. 1 summarizes the implemented software pipeline in `Backend/`:
1. **Visual Ingestion & Inference**: Optical uploads (`/api/v1/detections/upload`, `/api/v1/detect`) and sequential stream frames (`/api/v1/detections/stream-frame`) execute `ForestFireDetector` (`YOLO11n` default `yolo11n_fire.pt`; configurable `YOLOv8n` baseline).
2. **Convolutional XAI (EigenCAM)**: Forward hooks attached to `YOLO11n` layers `[10, 16, 19, 22]` (C2PSA + neck C3k2) compute SVD principal-component activation maps blended onto the input frame (`ai-model/inference/gradcam.py`).
3. **Temporal & Multimodal Fusion**: Stream feeds pass through Eq. (3) temporal persistence tracking (`TemporalPersistenceTracker`), followed by meteorological Fire Risk Index (FRI) verification (`fusion_engine.py`) across temperature, relative humidity, wind speed, and optional IoT anomalies.
4. **Forest-Only Satellite Geofencing (`forest_geofence.py`)**: Live NASA FIRMS VIIRS hotspots undergo a 4-Gate spatial filter verifying forest-reserve polygon containment and excluding human settlements and agricultural plains before incident promotion.
5. **Carbon Engine, Storage & Dashboard**: Calibrated confirmed fires invoke IPCC mass-balance Equations (1), (5)–(7) (`carbon_calculator.py`), severity-tiered alerting (`notifier.py`), MongoDB persistence (`database/connection.py` with offline fallback), and live visualization in the React/TypeScript + Leaflet web interface.

### C. Decision Flow Summary
1. Candidate frame evaluated by `YOLO11n` ($\tau_c = 0.25$, $\tau_{nms} = 0.45$).
2. On `/stream-frame`, if hits in sliding window $n = 5$ are $< k = 3$, status stays `PENDING_TEMPORAL_PERSISTENCE` (no alert, no CO₂).
3. On moderate confidence ($0.25 \le c_{\max} < 0.75$) under benign weather (`FRI < 45` and no sensor anomaly), decision is suppressed as `LIKELY_FALSE_POSITIVE`.
4. On `CONFIRMED_FIRE`, if `is_calibrated = False`, status is locked to `detection_only` (alert sent without area or CO₂). When calibrated, burned area, CO₂ mean, and Eq. (7) min/max bounds are computed and logged.

---

## IV. Datasets and Data Preparation

Detector weights in this repository were trained and evaluated using two vision benchmarks paired with live satellite corroboration streams, replacing candidate-only placeholders:

| Dataset / Stream | Role in Project | Split & Volume | Classes / Attributes |
| :--- | :--- | :--- | :--- |
| **Roboflow Forest Fire v10 (YOLOv11 format)** | Primary object-detector training & held-out evaluation | `2,892` train / `204` val (`573` inst.) / `208` test (`609` inst.) | 5 fine-grained classes (`Heavy smoke`, `Large fire`, `Low smoke`, `Medium fire`, `Small fire`) mapped operationally to `fire` / `smoke` |
| **FLAME UAV Aerial Dataset** | Secondary binary frame classifier evaluation | `25,018` Fire + `14,357` No_Fire train; `8,617` cross-flight test | Binary (`Fire`, `No_Fire`) |
| **NASA FIRMS Live Stream (NOAA-20 / NOAA-21 VIIRS & MODIS)** | Real-time satellite hotspot corroboration & Forest-Only geofencing | Live dynamic window (South Asia benchmark scan: `2,797` raw points) | `latitude`, `longitude`, `bright_ti4`, `frp`, `confidence`, `acq_date` |

**Table II.** *Implemented datasets and satellite validation streams.*

Standard YOLO preprocessing (`imgsz=640`, pixel normalization, and training-only geometric/photometric augmentations via Ultralytics) was applied during training while holding the 208-image test split strictly untouched until final checkpoint evaluation.

---

## V. Detection Methodology and Explainability

### A. Detector Selection & Post-Processing
Both `YOLOv8n` and `YOLO11n` were trained (`epochs=50, patience=10, batch=16, imgsz=640`, RTX 4050 Laptop GPU 6 GB). `YOLO11n` was promoted to the active default (`DEFAULT_MODEL_PATH = yolo11n_fire.pt`) due to superior `mAP@0.5`, Precision, F1-score, and lower parameter count.

Intersection over Union (IoU) between predicted box $B_i$ and reference box $B_j$ is:

$$\text{IoU}(B_i, B_j) = \frac{|B_i \cap B_j|}{|B_i \cup B_j|} \tag{1}$$

Boxes below $\tau_c = 0.25$ are discarded, followed by non-maximum suppression at $\tau_{nms} = 0.45$:

$$B_j \text{ suppressed if } \text{IoU}(B_j, B_m) \ge \tau_{nms} \text{ and } s_m > s_j \tag{2}$$

### B. Temporal Persistence Filtering (Eq. 3)
To suppress single-frame transient glitches or sunlit clouds in continuous feeds, `Backend/app/services/temporal_tracker.py` maintains a per-source sliding window `deque(maxlen=n)` (default $n = 5$). Let $z_t = 1$ if frame $t$ contains a detection above $\tau_c = 0.25$, else $0$:

$$\sum_{t = T - n + 1}^{T} z_t \ge k \quad (\text{default } k = 3, \, n = 5) \tag{3}$$

Exposed via `POST /api/v1/detections/stream-frame` and `POST /api/v1/detections/stream-reset`, downstream multimodal fusion, carbon calculation, and alerting execute only once $\sum z_t \ge k$.

### C. Convolutional EigenCAM Explainability
Rather than relying solely on bounding-box masks, `ai-model/inference/gradcam.py` attaches forward hooks to `YOLO11n` modules `[10, 16, 19, 22]` (the backbone `C2PSA` attention layer and multi-scale `C3k2` neck layers), stacks normalized first principal components across channels via SVD (**EigenCAM**), resizes the fused activation field to frame dimensions, and renders a 40/60 Jet heatmap overlay alongside bounding boxes (retaining box-guided saliency fallback when run without PyTorch weights).

---

## VI. Burned-Area, Forest Geofencing, and Carbon Emissions

### A. Spatial Calibration Gate
Where calibrated nadir ground sampling distance $g$ (metres/pixel) or known camera FOV (`fov_width_m × fov_height_m`) is provided, physical burned area is estimated from detection extent (or mask pixel count $N_m$):

$$A = N_m \cdot g^2 \quad \text{or calibrated FOV footprint converted to hectares } (1\,\text{ha} = 10^4\,\text{m}^2) \tag{4}$$

When `is_calibrated = False`, the backend refuses area/CO₂ conversion and records `area_status = "detection_only"`.

### B. 4-Gate Forest-Only Geofencing Filter
To ensure spaceborne thermal alerts reflect *forest* fires rather than agricultural stubble burning or urban heat sources, `Backend/app/services/forest_geofence.py` evaluates every FIRMS hotspot against four sequential gates backed by `forest_reserves.geojson`:
1. **Reserve Boundary Containment**: Ray-casting Point-in-Polygon (plus configurable coastal buffer margin) against 14 major forest reserve polygons across India and key ecological zones.
2. **Human Habitation Exclusion**: Haversine exclusion radii around major cities and settlements (`EXCLUDED_HUMAN_HABITATION`).
3. **Agricultural Plain Exclusion**: Bounding exclusion over high-intensity crop-burning belts such as Punjab/Haryana plains (`EXCLUDED_AGRICULTURAL_PLAINS`).
4. **Forest Canopy & Biome Classification**: Labeling verified hotspots as `CONFIRMED_FOREST_ZONE` with reserve ID and biome preset.

### C. Mass-Balance CO₂ Equation & Uncertainty Propagation
Following IPCC biomass burning mass-balance [1], [2] implemented in `Carbon-module/carbon_calculator.py`, dry biomass carbon released as $\text{CO}_2$ over burned area $A$ (ha) is:

$$E_{\text{CO}_2} = A \times B \times CF \times C_f \times \frac{44}{12} \tag{5}$$

where $B$ is dry biomass density ($\text{t ha}^{-1}$), $CF$ is combustion completeness factor ($0\text{–}1$), $C_f \approx 0.47$ is carbon fraction of dry matter, and $44/12$ converts carbon mass to $\text{CO}_2$ mass (equivalent to $E_{\text{CO}_2} = A_{\text{m}^2} \cdot B_{\text{kg/m}^2} \cdot \beta \cdot EF_{\text{CO}_2}$ with $EF_{\text{CO}_2} = C_f \cdot (44/12)$):

$$M_{\text{C}} = \frac{12}{44} \, E_{\text{CO}_2} \tag{6}$$

Assuming independent factor uncertainties in area ($\delta_A = 15\%$), biomass density ($\delta_B = 20\%$), combustion factor ($\delta_{CF} = 15\%$), and emission/carbon conversion ($\delta_{EF} = 5\%$), first-order relative error propagation yields:

$$\delta_{E_{\text{CO}_2}} = \sqrt{\delta_A^2 + \delta_B^2 + \delta_{CF}^2 + \delta_{EF}^2} = \sqrt{0.15^2 + 0.20^2 + 0.15^2 + 0.05^2} = \pm 29.4\% \tag{7}$$

Both point estimate and bounded range (`co2_min_tonnes`, `co2_max_tonnes`) are returned by `/api/v1/carbon/*` and `/api/v1/detections/*`. In the Bandipur Tropical Dry Forest reference case (`A = 5.2 ha`, `B = 180 t/ha`, `CF = 0.50`, `Cf = 0.47`), available biomass is `936.0 t`, consumed biomass is `468.0 t`, yielding `806.52 t CO₂` (`[569.18, 1,043.86] t` under Eq. 7, matching Eq. 5 units identically; using generalized $EF_{\text{CO}_2} = 1.57\text{ kg/kg}$ yields `734.76 t` for the same biomass).

---

## VII. Implementation Status and Software Interface

Every component listed in Table III corresponds to verified modules and executed endpoints in the repository:

| Module | Implemented Technologies & Artifacts | Status |
| :--- | :--- | :--- |
| **Visual Fire/Smoke Detector & XAI** | Python 3.12, PyTorch 2.6.0+cu124, Ultralytics `YOLO11n` (`yolo11n_fire.pt`) & `YOLOv8n`, EigenCAM forward hooks (`layers [10, 16, 19, 22]`), OpenCV | **Implemented** |
| **Temporal & Multimodal Fusion** | `temporal_tracker.py` (`deque` $k/n$ window), `fusion_engine.py` (Fire Risk Index + false-positive suppression) | **Implemented** |
| **Burned Area, Forest Geofence & Carbon** | `carbon_calculator.py` (Eqs. 1, 5–7, $\pm 29.4\%$), `forest_geofence.py` + `forest_reserves.geojson` (4-Gate filter) | **Implemented** |
| **Backend API Server** | Python **FastAPI** + **Uvicorn** (`Backend/main.py`, `/api/v1/*`, `/health`, Swagger docs) | **Implemented** |
| **Database Layer** | MongoDB with Motor async driver + persistent JSON database store fallback (`database/local_store.py`) | **Implemented** |
| **Web Dashboard & GIS Map** | React 18, TypeScript, Vite, Tailwind CSS, Leaflet satellite map, Open-Meteo & NASA FIRMS VIIRS | **Implemented** |
| **Automated Alert Dispatch** | Automated severity-tiered alert generation & persistent database logging (`notifier.py` + `/api/v1/alerts`) | **Implemented (SMS/Email Mocked)** |

**Table III.** *Implemented software stack and verification status.*

---

## VIII. Experimental Evaluation and System Verification

### A. Object Detection Benchmark (Held-Out Test Split)
Both candidate detectors were trained identically (`50 epochs`, `patience=10`, `batch=16`, `imgsz=640`, NVIDIA RTX 4050 Laptop GPU 6 GB) and evaluated on the unseen Roboflow Forest Fire v10 test set (`208 images`, `609 ground-truth instances`):

| Model (Weights) | Params / GFLOPs | Best / Stop Epoch | Precision | Recall | F1-Score | mAP@0.5 | mAP@0.5:0.95 | Inference / E2E Latency | Throughput (Inf / E2E) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **YOLOv8n** (`yolov8n_fire.pt`) | `3.01M` / `8.1G` | `13` / `23` | `0.3908` | **`0.4300`** | `0.4095` | `0.3734` | `0.1690` | **`5.14 ms`** / `8.12 ms` | **`194.7`** / `123.1 FPS` |
| **YOLO11n [Active]** (`yolo11n_fire.pt`) | **`2.58M`** / **`6.3G`** | `22` / `32` | **`0.5025`** | `0.3968` | **`0.4434`** | **`0.3932`** | **`0.1798`** | `7.73 ms` / `10.81 ms` | `129.3` / `92.5 FPS` |

**Table IV.** *Held-out object detection benchmark on 208 test images (609 instances).*

`YOLO11n` reduces parameter count by `14.3%` and GFLOPs by `22.2%` while improving Precision by `+0.1117` (`+28.6%` relative), F1-score by `+0.0339`, and `mAP@0.5` by `+0.0198`, motivating its selection as the production detector (`92.5 FPS` end-to-end comfortably exceeds real-time camera frame rates).

### B. Secondary Frame Classifier Evaluation (FLAME Cross-Flight)
To verify cross-flight domain generalization, a lightweight 3-layer binary CNN trained on `8,000` balanced FLAME training frames achieved `99.31%` internal accuracy, but dropped to **`58.05%` Accuracy** (`Precision = 0.6605`, `Recall = 0.6097`) across the full `8,617`-image unseen flight test set—quantifying the cross-flight domain gap and justifying `YOLO11n` + temporal/weather fusion as the primary detector.

| Classifier / Stage | Dataset & Split | Accuracy | Precision | Recall | Purpose in System |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Binary CNN (3-layer) | FLAME balanced subset (`8,000`) | `99.31%` | `—` | `—` | Sanity baseline |
| Binary CNN (3-layer) | FLAME cross-flight test (`8,617`) | **`58.05%`** | `0.6605` | `0.6097` | Quantifies cross-flight shift |
| `YOLO11n` Active Pipeline | Automated API Suite (`19/19` passing) | `—` | `—` | `—` | Primary production detection + fusion |

**Table V.** *Secondary FLAME classifier domain-shift measurement vs. active YOLO11n API verification.*

### C. System-Level & Forest-Only Satellite Verification
Automated FastAPI `TestClient` checks (`pytest tests -v`: **19 passed, 0 failed**) and live NASA FIRMS VIIRS pulls verified every pipeline gate:

| Verification Check | Observed Output | Result |
| :--- | :--- | :--- |
| Full FastAPI Suite (`tests/test_backend_api.py`) | `19/19` tests passing (`10.40 s`), Vite production build passing (`11.01 s`) | **Verified** |
| Eq. (3) Temporal Stream (`/stream-frame`) | Frames `1–2` stay `PENDING_TEMPORAL_PERSISTENCE`; Frame `3/5` unlocks `CONFIRMED_FIRE` + Carbon + Alert | **Verified** |
| EigenCAM Hooks (`gradcam.py`) | Real forward activations on `YOLO11n` layers `[10, 16, 19, 22]` write non-empty saliency overlays | **Verified** |
| Uncalibrated Gate (`is_calibrated=False`) | Locks event to `detection_only`; `carbon_footprint = null` | **Verified** |
| Benign-Weather False-Positive Gate | Moderate score (`0.50`) + `FRI < 45` suppresses to `LIKELY_FALSE_POSITIVE` (`0` carbon, `0` alerts) | **Verified** |
| Live NASA FIRMS VIIRS South Asia Scan | `2,797` raw VIIRS hotspots $\rightarrow$ `437` `CONFIRMED_FOREST_ZONE`, `2,360` excluded (urban/agricultural) | **Verified** |

**Table VI.** *End-to-end system, temporal gating, XAI, and live satellite verification results.*

### D. Carbon Footprint & Uncertainty Output (Case Study Benchmark)
Table VII summarizes `/api/v1/carbon/case-study` output (`Tropical Dry Forest`, $A = 5.2\,\text{ha}$, $B = 180\,\text{t ha}^{-1}$, $CF = 0.50$, $C_f = 0.47$):

| Parameter / Output | Value | Uncertainty / Provenance |
| :--- | :--- | :--- |
| Calibrated Burned Area ($A$) | `5.20 ha` (`52,000 m²`) | $\delta_A = \pm 15\%$ |
| Biomass Density ($B$) / Consumed ($CF$) / $C_f$ | `180 t ha⁻¹` / `0.50` / `0.47` | $\delta_B = \pm 20\%$, $\delta_{CF} = \pm 15\%$, $\delta_{EF} = \pm 5\%$ (IPCC Biome Preset) |
| Estimated $\text{CO}_2$ Released ($E_{\text{CO}_2}$) | **`806.52 tonnes CO₂`** | **Eq. (7) Bounds: `569.18 – 1,043.86 tonnes` ($\pm 29.4\%$)** |
| Passenger Vehicle Equivalency | `175 cars/year` (`4.6 t/car/yr`) | Severity: **High** (Rapid Dispatch) |

**Table VII.** *Calibrated carbon footprint benchmark and Eq. (7) uncertainty bounds.*

---

## IX. Limitations and Future Work

1. **Moderate Baseline Object Recall (`0.3968` on `YOLO11n`)**: Distant thin smoke plumes and heavy haze reduce small-target recall; upgrading training schedules and mining hard negatives collected via `/api/v1/feedback/confirm` will improve sensitivity.
2. **Secondary Classifier Capacity**: Replacing the 3-layer binary CNN (`58.05%` on cross-flight FLAME) with a pretrained `MobileNetV3-Small` or `ResNet18` backbone and running a stratified lighting/condition evaluation script (`Flame` vs `Smoke-only`, `Day` vs `Dusk`) remains a direct accuracy upgrade.
3. **Camera Geometry vs. Nadir FOV**: Tower-mounted oblique cameras require intrinsic calibration and DEM ray-casting for exact ground polygon projection beyond rectangular FOV scaling.
4. **Notification Gateway Credentials**: Alert dispatching runs an auditable console/API workflow in `notifier.py` awaiting production SMTP/Twilio credentials from disaster-response agencies.

---

## X. Conclusion

We presented an implemented and experimentally verified AI forest fire detection and carbon impact platform unifying `YOLO11n` visual detection, PyTorch-hook EigenCAM explainability, sequential `3/5` temporal persistence filtering, meteorological Fire Risk Index suppression, 4-Gate Forest-Only NASA FIRMS VIIRS geofencing, and Eq. (1)/(7) IPCC carbon accounting ($\pm 29.4\%$ bounds). By strictly separating detection confidence from spatial area estimation and restricting spaceborne thermal alerts to mapped forest reserves, the system reduces false alarms from non-forest heat sources while providing fast (`7.73 ms` GPU inference), auditable environmental impact metrics ready for agency oversight.

---

## References

[1] J. H. Seiler and P. J. Crutzen, “Estimates of gross and net fluxes of carbon between the biosphere and the atmosphere from biomass burning,” *Climatic Change*, vol. 2, no. 3, pp. 207–247, 1980.  
[2] Y. Chen et al., “Multi-decadal trends and variability in burned area from the fifth version of the Global Fire Emissions Database (GFED5),” *Earth Syst. Sci. Data*, vol. 15, no. 11, pp. 5227–5259, 2023.  
[3] NASA, “Fire Information for Resource Management System (FIRMS).” [Online]. Available: https://firms.modaps.eosdis.nasa.gov/  
[4] A. Haque and H. Soliman, “A Transformer Autoencoder, Isolation Forest, and XGBoost-based detection model,” *Future Internet*, vol. 17, no. 164, 2025.  
[5] G. M. I. Alam, X. Zhang, H. Zheng, and L. Shannon, “FireNet: CNN and explainable AI for fire detection,” *IEEE Access*, 2025.  
[6] K. Zhou and S. Jiang, “An improved YOLOv11n model for forest fire detection,” *Sensors*, vol. 25, no. 2989, 2025.  
[7] J. Redmon, S. Divvala, R. Girshick, and A. Farhadi, “You only look once: Unified, real-time object detection,” in *Proc. IEEE Conf. Comput. Vis. Pattern Recognit. (CVPR)*, Las Vegas, NV, USA, 2016, pp. 779–788.  
[8] R. Xu, H. Lin, K. Lu, L. Cao, and Y. Liu, “An ensemble learning-based model for forest fire prediction,” *Forests*, vol. 12, no. 217, 2021.  
[9] L. Giglio, L. Boschetti, D. P. Roy, M. L. Humber, and C. O. Justice, “The Collection 6 MODIS burned area mapping algorithm and product,” *Remote Sens. Environ.*, vol. 217, pp. 72–85, 2018.  
[10] Gaia, Solutions on Demand, “D-Fire: An image dataset for fire and smoke detection.” [Online]. Available: https://github.com/gaiasd/DFireDataset  
[11] M. Chetoui and M. A. Akhloufi, “Enhancements for YOLOv8 and YOLOv7 for smoke and fire detection,” *Fire*, vol. 7, no. 135, 2024.  
[12] I. ElMadafri, M. Pena, and N. Olmedo Torre, “Real-time forest fire detection using hierarchical multitask knowledge distillation,” *Fire*, vol. 7, no. 392, 2024.  
[13] K. Zhou and S. Jiang, “Lightweight YOLOv11 for real-time forest fire detection,” *Electronics*, vol. 14, no. 1508, 2025.  
[14] Y. Li et al., “An image processing method for forest fire prediction,” *PLOS ONE*, vol. 21, no. 1, 2026.  
[15] M. Aaricha, A. Rouijel, and A. Amine, “A deep learning model to predict fire from satellite imagery,” *Procedia Computer Science*, vol. 251, pp. 758–763, 2025.  
[16] K. Patil et al., “Machine learning algorithms to predict forest fires,” *Int. Res. J. Multidiscip. Technovation*, 2025.  
[17] K. Zhou and S. Jiang, “A lightweight forest fire detection technique based on YOLO feature extraction with attention mechanisms,” *Sensors*, 2025.  
[18] M. Chetoui and M. A. Akhloufi, “YOLO-based deep learning models for real-time fire detection,” *Fire*, 2024.  
[19] Y. Li et al., “Combining image processing and deep learning to boost early forest fire detection and prediction,” 2026.  
[20] R. Xu et al., “Reducing false positives in deep-learning-based forest fire detection and mitigation using an ensemble approach,” *Forests*, 2024.  
[21] A. Haque and H. Soliman, “Hybrid machine learning and transformer models for predicting forest fires,” *Future Internet*, 2025.  
[22] Y. Wu et al., “Transformers and HDSDNet architecture for multiscale detection of smoke from forest fires,” *IEEE Access*, 2025.  
[23] Z. Zhang et al., “A machine learning approach to optimize forest firefighter resource dispatch,” *Fire Safety Science*, 2023.  
[24] X. Zhao and S. T. Jacobson, “Fusion of sensor data and critical fire weather information for early detection of forest fires,” *Forest Science*, 2023.  
[25] F. De Souza Ribeiro et al., “Artificial intelligence models for forest fire risk prediction,” *Forest Science Journal*, 2023.  
[26] M. P. Lima and D. D. Monteiro, “Machine-learning-based algorithms to predict forest fire weather conditions,” *Remote Sensing*, 2023.  
[27] J. Ferreira et al., “A machine learning model for evaluation of forest cover conditions and their effect on forest fire risk prediction,” *J. Environ. Sci.*, 2023.  
[28] J. Widodo et al., “Detection of risk areas from peat fires using DInSAR methods,” *IEEE Access*, 2019.  
[29] S. F. Rubab et al., “FireDetXplainer: explained models for fire detection,” *IEEE Access*, 2024.  
[30] D. Q. Tran et al., “Forest fire response system using deep learning approaches,” *IEEE Access*, 2022.  
[31] G. M. I. Alam et al., “Real-time detection of forest fires using FireNet-CNN methodology,” unpublished, 2025.  
[32] X. Chen et al., “Wildfire detection using a drone-based dataset,” *IEEE Access*, 2022.
