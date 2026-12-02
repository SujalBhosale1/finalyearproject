import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Trees,
  Flame,
  ShieldAlert,
  ShieldCheck,
  Zap,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Globe2,
  FileText,
  Database,
  Clock,
  Eye,
  Layers,
  ChevronDown,
  MapPin,
  Satellite,
  SlidersHorizontal,
  BellRing,
  Sparkles,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

interface FaqItem {
  q: string;
  a: string;
}

const PROJECT_FAQS: FaqItem[] = [
  {
    q: 'How does the system make sure satellite alerts trigger ONLY for forests and not houses or farms?',
    a: 'Every thermal hotspot fetched from NASA FIRMS VIIRS (375 m resolution) passes through our 4-Gate Forest-Only Geofencing Engine (forest_geofence.py + forest_reserves.geojson). Gate 1 checks containment inside mapped forest reserve polygons; Gate 2 excludes major cities and human habitations via Haversine exclusion radii; Gate 3 filters out intensive agricultural crop-burning plains (such as Punjab/Haryana stubble belts); and Gate 4 assigns the verified biome. In our live South Asia scan, 2,797 raw hotspots were automatically filtered down to 437 confirmed forest-zone events while excluding 2,360 urban/agricultural false hotspots.',
  },
  {
    q: 'Is wildfire detection and alert logging completely automated?',
    a: 'Yes. Once an image or stream frame is ingested, YOLO11n detection, EigenCAM explainability, temporal gating (on streams), meteorological Fire Risk Index (FRI) verification, carbon accounting, and database alert persistence execute automatically with zero manual confirmation buttons required. Confirmed fires immediately create alert records and notify the /alerts & /dashboard feeds.',
  },
  {
    q: 'Why does uncalibrated camera footage remain "detection_only" without CO₂ numbers?',
    a: 'Following our IEEE methodology (Section III-A & VI-A), a 2D pixel bounding box around smoke or flames is affected by camera angle and distance—it is not a physical measurement of burned forest hectares. Whenever spatial calibration / Field-of-View (is_calibrated = false) is disabled, the backend enforces area_status = "detection_only" and withholds fabricated burned-area or CO₂ figures until physical geometry is supplied.',
  },
  {
    q: 'How do EigenCAM XAI and bounding boxes work together?',
    a: 'YOLO11n predicts fire and smoke bounding boxes with confidence scores. Immediately afterward, our EigenCAM module attaches PyTorch forward hooks to internal YOLO11n layers [10, 16, 19, 22] (C2PSA attention and multi-scale C3k2 neck layers) and applies SVD principal-component projection to generate a Jet saliency heatmap showing exactly which flame/smoke pixels drove the neural prediction.',
  },
  {
    q: 'How does the system prevent single-frame flashes, clouds, or sunlight reflections from triggering false alarms?',
    a: 'Two independent safety layers protect against false alarms: (1) On continuous stream mode (/api/v1/detections/stream-frame), Equation (3) Temporal Persistence keeps a sliding window of n = 5 frames and requires at least k = 3 detections exceeding τc = 0.25 before confirming an event. (2) Multimodal FRI Fusion checks temperature, humidity, and wind speed; moderate visual detections (0.25–0.75) under benign, humid, calm weather (FRI < 45 and no sensor anomaly) are suppressed as LIKELY_FALSE_POSITIVE.',
  },
  {
    q: 'Why was YOLO11n selected as the active detector instead of YOLOv8n or the FLAME CNN?',
    a: 'Both detectors were trained under identical settings (50 epochs, batch 16, imgsz 640, RTX 4050 6 GB) on 2,892 Roboflow Forest Fire v10 images and tested on 208 held-out test images (609 instances). YOLO11n outperformed YOLOv8n on Precision (0.5025 vs 0.3908), F1-score (0.4434 vs 0.4095), and mAP@0.5 (0.3932 vs 0.3734) using 14.3% fewer parameters (2.58M vs 3.01M) at 7.73 ms inference (129.3 FPS). Meanwhile, our secondary 3-layer binary CNN reached 99.31% on balanced FLAME training subsets but dropped to 58.05% on cross-flight test splits—proving YOLO11n + multimodal verification is far more reliable.',
  },
  {
    q: 'How is the carbon footprint (CO₂) and ±29.4% uncertainty range calculated?',
    a: 'Once spatially calibrated, Equation (1)/(5) computes E_CO2 = Burned Area (ha) × Biome Biomass Density (t/ha) × Combustion Factor × Carbon Fraction (0.47) × (44/12), using biome presets ranging from 50 t/ha (Grassland) to 250 t/ha (Tropical Rainforest). Equation (7) then propagates first-order factor uncertainties (δA = 15%, δB = 20%, δCF = 15%, δEF = 5%) to report a bounded min–max interval (±29.4%), e.g., 806.52 tonnes CO₂ (range 569.18 – 1,043.86 t) for the 5.2 ha Bandipur benchmark.',
  },
  {
    q: 'What happens if MongoDB is offline during a live demonstration?',
    a: 'The backend database layer (database/connection.py + database/local_store.py) automatically falls back to an async Motor-compatible persistent local JSON database store when MongoDB is unreachable. Every detection, carbon estimate, and emergency alert notification is still saved reliably to disk and immediately visible across /alerts, /reports, and /dashboard.',
  },
];

export const LandingPage: React.FC = () => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-white overflow-x-hidden">
      {/* Top Sticky Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 px-6 lg:px-12 h-20 flex items-center justify-between">
        <NavLink to="/landing" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-700 via-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30">
            <Trees className="w-6 h-6" />
          </div>
          <div>
            <span className="font-poppins font-bold text-lg tracking-tight text-white flex items-center gap-1.5">
              Forest<span className="text-emerald-400">Guard</span> AI
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-sans uppercase tracking-wider">
                v2.0 Live
              </span>
            </span>
            <span className="text-[10px] text-slate-400 hidden sm:block">
              Wildfire Detection &amp; Carbon Impact Platform
            </span>
          </div>
        </NavLink>

        <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-300">
          <a href="#overview" className="hover:text-emerald-400 transition-colors">Overview</a>
          <a href="#how-it-works" className="hover:text-emerald-400 transition-colors">6-Stage Flow</a>
          <a href="#models" className="hover:text-emerald-400 transition-colors">AI Models</a>
          <a href="#forest-geofence" className="hover:text-emerald-400 transition-colors">Forest-Only Filter</a>
          <a href="#carbon-math" className="hover:text-emerald-400 transition-colors">CO₂ Equations</a>
          <a href="#benchmarks" className="hover:text-emerald-400 transition-colors">Benchmarks</a>
          <a href="#faqs" className="hover:text-emerald-400 transition-colors">FAQs</a>
        </nav>

        <div className="flex items-center gap-2.5">
          <NavLink to="/detection" className="hidden sm:block">
            <Button variant="ghost" size="sm" className="text-slate-200 hover:text-emerald-400">
              Try AI Scanner
            </Button>
          </NavLink>
          <NavLink to="/dashboard">
            <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Launch App
            </Button>
          </NavLink>
        </div>
      </header>

      {/* 1. Hero Section */}
      <section id="overview" className="relative pt-32 pb-20 px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[850px] h-[480px] bg-gradient-to-tr from-emerald-900/35 via-teal-600/15 to-orange-600/20 rounded-full blur-[130px] opacity-80" />
        </div>

        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Final Year Engineering Project · Dept. of Computer Science &amp; Business Systems (JSPM RSCOE)</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-poppins font-black tracking-tight text-white leading-[1.12] max-w-5xl">
            AI-Based{' '}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-orange-400 bg-clip-text text-transparent">
              Forest Fire Detection
            </span>{' '}
            with Carbon Footprint Impact Analysis
          </h1>

          <p className="mt-6 text-sm sm:text-lg text-slate-300 max-w-3xl leading-relaxed">
            An automated wildfire intelligence platform combining <strong className="text-white">YOLO11n</strong> vision detection,{' '}
            <strong className="text-white">EigenCAM</strong> neural explainability,{' '}
            <strong className="text-white">Eq. (3) temporal persistence</strong>, weather-driven{' '}
            <strong className="text-white">Fire Risk Index suppression</strong>,{' '}
            <strong className="text-white">4-Gate Forest-Only NASA VIIRS geofencing</strong>, and{' '}
            <strong className="text-white">IPCC mass-balance CO₂ emissions auditing</strong>.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-3.5">
            <NavLink to="/detection">
              <Button size="lg" variant="primary" rightIcon={<Flame className="w-5 h-5" />}>
                Run Live Fire &amp; XAI Scanner
              </Button>
            </NavLink>
            <NavLink to="/monitoring">
              <Button size="lg" variant="glass" leftIcon={<Satellite className="w-5 h-5 text-emerald-400" />}>
                Open Forest-Only NASA Satellite Map
              </Button>
            </NavLink>
            <NavLink to="/dashboard">
              <Button size="lg" variant="outline" leftIcon={<Globe2 className="w-5 h-5 text-teal-400" />}>
                Command Dashboard
              </Button>
            </NavLink>
          </div>

          {/* Real Verified Headline Benchmarks */}
          <div className="mt-16 w-full grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {[
              {
                label: 'YOLO11n GPU Latency',
                val: '7.73 ms',
                sub: '129.3 FPS inference · 2.58M params',
                color: 'text-emerald-400',
              },
              {
                label: 'Held-Out Detection mAP@0.5',
                val: '0.3932',
                sub: 'Precision 0.5025 · 208 test images',
                color: 'text-teal-300',
              },
              {
                label: 'Forest-Only VIIRS Scan',
                val: '437 / 2,797',
                sub: '2,360 urban/farm hotspots excluded',
                color: 'text-amber-400',
              },
              {
                label: 'CO₂ Benchmark (±29.4%)',
                val: '806.52 t',
                sub: '5.2 ha Bandipur · 569.18–1,043.86 t',
                color: 'text-orange-400',
              },
            ].map((stat, i) => (
              <div
                key={i}
                className="p-5 sm:p-6 rounded-3xl bg-slate-900/70 backdrop-blur-xl border border-slate-800 text-center hover:border-emerald-500/40 transition-all shadow-xl"
              >
                <div className={`text-2xl sm:text-3xl font-extrabold font-poppins ${stat.color} mb-1`}>
                  {stat.val}
                </div>
                <div className="text-xs font-bold text-slate-200 uppercase tracking-wider">{stat.label}</div>
                <div className="text-[11px] text-slate-400 mt-1">{stat.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. What It Does — Problem vs. Project Solution */}
      <section className="py-20 px-6 lg:px-12 bg-slate-900/40 border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Why This System Matters</span>
            <h2 className="text-3xl lg:text-4xl font-poppins font-bold text-white mt-2">
              Solving Four Real-World Failures in Wildfire AI
            </h2>
            <p className="text-sm text-slate-400 mt-3">
              Standard AI detectors stop after drawing a bounding box. ForestGuard connects vision detection to spatial physics, weather context, satellite forest verification, and atmospheric CO₂ auditing.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                badge: 'Gap 1 · Explainability',
                title: 'Pixel Box ≠ Trustworthy Evidence',
                problem: 'Black-box detections give no proof of which visual pixels triggered an alarm.',
                solution: 'PyTorch forward hooks extract EigenCAM activation heatmaps from YOLO11n internal layers [10, 16, 19, 22].',
                icon: Eye,
              },
              {
                badge: 'Gap 2 · False Alarms',
                title: 'Sun Glare, Fog & 1-Frame Glitches',
                problem: 'Cameras over trees frequently mistake sunlit clouds or mist for thin smoke plumes.',
                solution: 'Eq. (3) 3-of-5 temporal persistence plus meteorological FRI suppression drop low-risk alerts automatically.',
                icon: ShieldCheck,
              },
              {
                badge: 'Gap 3 · Non-Forest Noise',
                title: 'Stubble Burning & Urban Heat',
                problem: 'Raw NASA VIIRS hotspots alert on crop fields, factories, and settlements outside forests.',
                solution: '4-Gate Forest-Only Geofencing restricts alerts strictly to mapped forest reserve polygons.',
                icon: MapPin,
              },
              {
                badge: 'Gap 4 · Physical Units',
                title: 'Bounding Box ≠ Burned Hectares',
                problem: 'Uncalibrated photos cannot measure ground area or carbon emissions reliably.',
                solution: 'Uncalibrated feeds stay locked as detection_only; calibrated detections output CO₂ with Eq. (7) ±29.4% bounds.',
                icon: Layers,
              },
            ].map((item, idx) => (
              <Card key={idx} className="bg-slate-900/80 border-slate-800 p-6 flex flex-col justify-between space-y-4 hover:border-emerald-500/40">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                      {item.badge}
                    </span>
                    <item.icon className="w-5 h-5 text-emerald-400" />
                  </div>
                  <h3 className="text-base font-bold text-white leading-snug">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    <strong className="text-slate-300">Challenge:</strong> {item.problem}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-800/80 text-xs text-emerald-300 leading-relaxed">
                  <strong>Our Solution:</strong> {item.solution}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 3. How It Works — Detailed 6-Stage Pipeline Flow */}
      <section id="how-it-works" className="py-24 px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">End-to-End Automated Flow</span>
          <h2 className="text-3xl lg:text-4xl font-poppins font-bold text-white mt-2">
            How Every Detection Moves Through 6 Automated Stages
          </h2>
          <p className="text-sm text-slate-400 mt-3">
            Zero manual confirmation clicks: once a camera image or stream frame enters the backend, all 6 stages run sequentially in real time.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Optical & Stream Ingestion',
              endpoint: 'POST /api/v1/detections/upload · /stream-frame',
              desc: 'Receives forest watchtower photos, UAV frames, or sequential stream bursts along with GPS coordinates, biome preset, and camera FOV geometry.',
              icon: Zap,
            },
            {
              step: '02',
              title: 'YOLO11n + EigenCAM XAI',
              endpoint: 'yolo11n_fire.pt · gradcam.py',
              desc: 'Runs single-pass inference (threshold τc = 0.25, NMS = 0.45) to localize flames/smoke and extracts real SVD EigenCAM activation maps from layers [10, 16, 19, 22].',
              icon: Cpu,
            },
            {
              step: '03',
              title: 'Temporal Persistence Gate (Eq. 3)',
              endpoint: 'temporal_tracker.py · deque(maxlen=5)',
              desc: 'On stream mode, single-frame flashes wait in PENDING_TEMPORAL_PERSISTENCE until at least k = 3 frames out of the last n = 5 confirm a hazard.',
              icon: Clock,
            },
            {
              step: '04',
              title: 'Multimodal FRI Fusion',
              endpoint: 'fusion_engine.py · Open-Meteo Telemetry',
              desc: 'Combines visual confidence with ambient temperature, relative humidity, and wind speed into a Fire Risk Index (0–100), automatically suppressing benign-weather false positives.',
              icon: SlidersHorizontal,
            },
            {
              step: '05',
              title: 'Calibration Gate & IPCC Carbon',
              endpoint: 'carbon_calculator.py · Eqs. (1), (5)–(7)',
              desc: 'If uncalibrated, stops cleanly at detection_only. If calibrated, computes burned hectares, tonnes of CO₂ emitted, vehicle/tree equivalencies, and ±29.4% uncertainty bounds.',
              icon: Trees,
            },
            {
              step: '06',
              title: 'Automated DB Alert & Dashboard',
              endpoint: 'MongoDB / local_store.py · /api/v1/alerts',
              desc: 'Automatically saves detection metadata, carbon metrics, and severity-tiered emergency alerts (Low/Medium/High/Critical) into the persistent database.',
              icon: BellRing,
            },
          ].map((stage, idx) => (
            <Card key={idx} className="bg-slate-900/70 border-slate-800 p-7 hover:border-emerald-500/40 transition-all relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <stage.icon className="w-5 h-5" />
                </div>
                <span className="text-3xl font-black font-poppins text-slate-800">{stage.step}</span>
              </div>
              <h3 className="text-lg font-bold text-white mb-1.5">{stage.title}</h3>
              <div className="text-[11px] font-mono text-emerald-400 mb-3">{stage.endpoint}</div>
              <p className="text-xs text-slate-400 leading-relaxed">{stage.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. All Models & Engines Reference Table */}
      <section id="models" className="py-20 px-6 lg:px-12 bg-slate-900/40 border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Complete Model Inventory</span>
            <h2 className="text-3xl lg:text-4xl font-poppins font-bold text-white mt-2">
              Every AI Model &amp; Decision Engine Explained
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Where each model sits in the repository, when it executes, and its verified responsibility.
            </p>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-slate-800 bg-slate-950/70 shadow-2xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-300 uppercase tracking-wider text-[11px]">
                  <th className="py-4 px-5">Model / Engine</th>
                  <th className="py-4 px-5">File / Weights</th>
                  <th className="py-4 px-5">When It Runs</th>
                  <th className="py-4 px-5">Role &amp; Verified Performance</th>
                  <th className="py-4 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-300">
                <tr className="hover:bg-slate-900/40">
                  <td className="py-4 px-5 font-bold text-white">YOLO11n Fire Detector</td>
                  <td className="py-4 px-5 font-mono text-emerald-400">yolo11n_fire.pt</td>
                  <td className="py-4 px-5">Every image upload &amp; stream frame</td>
                  <td className="py-4 px-5">Primary detector (`2.58M` params): Precision `0.5025`, Recall `0.3968`, F1 `0.4434`, `mAP@0.5 = 0.3932`, `7.73 ms` (`129.3 FPS`).</td>
                  <td className="py-4 px-5"><Badge variant="success">Active Default</Badge></td>
                </tr>
                <tr className="hover:bg-slate-900/40">
                  <td className="py-4 px-5 font-bold text-white">YOLOv8n Baseline</td>
                  <td className="py-4 px-5 font-mono text-slate-300">yolov8n_fire.pt</td>
                  <td className="py-4 px-5">Benchmarking &amp; fallback config</td>
                  <td className="py-4 px-5">Trained identically on Forest Fire v10 (`3.01M` params): `mAP@0.5 = 0.3734`, `P = 0.3908`, `R = 0.4300`, `5.14 ms`.</td>
                  <td className="py-4 px-5"><Badge variant="info">Baseline A</Badge></td>
                </tr>
                <tr className="hover:bg-slate-900/40">
                  <td className="py-4 px-5 font-bold text-white">EigenCAM XAI</td>
                  <td className="py-4 px-5 font-mono text-orange-400">gradcam.py</td>
                  <td className="py-4 px-5">Post-YOLO inference</td>
                  <td className="py-4 px-5">PyTorch forward hooks on `YOLO11n` layers `[10, 16, 19, 22]` compute SVD heatmaps showing flame/smoke evidence.</td>
                  <td className="py-4 px-5"><Badge variant="success">Active</Badge></td>
                </tr>
                <tr className="hover:bg-slate-900/40">
                  <td className="py-4 px-5 font-bold text-white">Temporal Persistence Eq. (3)</td>
                  <td className="py-4 px-5 font-mono text-amber-400">temporal_tracker.py</td>
                  <td className="py-4 px-5">Sequential `/stream-frame` feeds</td>
                  <td className="py-4 px-5">Per-camera sliding window (`deque(maxlen=5)`); blocks transient glitches until `&ge; 3` frames exceed `τc = 0.25`.</td>
                  <td className="py-4 px-5"><Badge variant="success">Active</Badge></td>
                </tr>
                <tr className="hover:bg-slate-900/40">
                  <td className="py-4 px-5 font-bold text-white">Multimodal FRI Engine</td>
                  <td className="py-4 px-5 font-mono text-cyan-400">fusion_engine.py</td>
                  <td className="py-4 px-5">Before alert &amp; carbon stage</td>
                  <td className="py-4 px-5">Cross-verifies visual score with Temp, Humidity, Wind (`FRI 0–100`) to suppress calm/humid false positives.</td>
                  <td className="py-4 px-5"><Badge variant="success">Active</Badge></td>
                </tr>
                <tr className="hover:bg-slate-900/40">
                  <td className="py-4 px-5 font-bold text-white">4-Gate Forest Geofence</td>
                  <td className="py-4 px-5 font-mono text-emerald-300">forest_geofence.py</td>
                  <td className="py-4 px-5">Live NASA VIIRS satellite pulls</td>
                  <td className="py-4 px-5">Polygon containment + city &amp; crop-belt exclusion isolating `CONFIRMED_FOREST_ZONE` fires (`437 / 2,797`).</td>
                  <td className="py-4 px-5"><Badge variant="success">Active</Badge></td>
                </tr>
                <tr className="hover:bg-slate-900/40">
                  <td className="py-4 px-5 font-bold text-white">IPCC Carbon + Eq. (7)</td>
                  <td className="py-4 px-5 font-mono text-teal-300">carbon_calculator.py</td>
                  <td className="py-4 px-5">Calibrated confirmed fires only</td>
                  <td className="py-4 px-5">Computes hectares, biome CO₂ tonnes, car/tree equivalencies, and first-order uncertainty bounds (`±29.4%`).</td>
                  <td className="py-4 px-5"><Badge variant="success">Active</Badge></td>
                </tr>
                <tr className="hover:bg-slate-900/40">
                  <td className="py-4 px-5 font-bold text-white">FireBinaryCNN</td>
                  <td className="py-4 px-5 font-mono text-slate-400">fire_classifier.pt</td>
                  <td className="py-4 px-5">Offline FLAME cross-flight audit</td>
                  <td className="py-4 px-5">3-layer CNN (`99.31%` internal subset vs `58.05%` cross-flight FLAME test), motivating YOLO11n adoption.</td>
                  <td className="py-4 px-5"><Badge variant="warning">Benchmark Only</Badge></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 5. Forest-Only Satellite Geofencing Deep-Dive */}
      <section id="forest-geofence" className="py-24 px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
              Forest-Only Satellite Architecture
            </span>
            <h2 className="text-3xl lg:text-4xl font-poppins font-bold text-white leading-tight">
              Detecting Only Inside Forest Regions — Excluding Cities &amp; Farms
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Live satellite feeds from <strong className="text-white">NASA FIRMS VIIRS (NOAA-20)</strong> detect any strong thermal anomaly across a country—including industrial flares, urban heat islands, and seasonal agricultural crop burning. Our 4-Gate spatial geofence ensures only real forest reserve fires become alerts.
            </p>

            <div className="space-y-3 pt-2">
              {[
                {
                  gate: 'Gate 1 · Forest Boundary Ray-Casting',
                  text: 'Tests coordinates against 14 mapped forest reserve polygons in forest_reserves.geojson (Bandipur, Nagarhole, Simlipal, Corbett, Sundarbans, Amazon Basin, etc.).',
                },
                {
                  gate: 'Gate 2 · Human Habitation Exclusion',
                  text: 'Rejects coordinates falling inside major city/urban settlement radii (EXCLUDED_HUMAN_HABITATION).',
                },
                {
                  gate: 'Gate 3 · Agricultural Stubble-Burning Filter',
                  text: 'Screens out high-density seasonal farmland burning zones such as the Punjab–Haryana plains (EXCLUDED_AGRICULTURAL_PLAINS).',
                },
                {
                  gate: 'Gate 4 · Biome Assignment & Live Map Alerting',
                  text: 'Promotes remaining hits as CONFIRMED_FOREST_ZONE with auto-linked IPCC biome fuel density.',
                },
              ].map((g, i) => (
                <div key={i} className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-white">{g.gate}</div>
                    <div className="text-xs text-slate-400 mt-0.5 leading-relaxed">{g.text}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <Card className="bg-slate-900/80 border-slate-800 p-8 space-y-6 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Satellite className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm font-bold text-white">Verified South Asia VIIRS Pull Output</span>
                </div>
                <Badge variant="success">VIIRS_NOAA20_NRT</Badge>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-400">Raw NASA FIRMS Hotspots Scanned</div>
                    <div className="text-2xl font-extrabold font-poppins text-white">2,797 hotspots</div>
                  </div>
                  <span className="text-xs font-mono text-slate-500">Unfiltered Feed</span>
                </div>

                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-amber-300">Excluded (Cities, Towns &amp; Agricultural Plains)</div>
                    <div className="text-2xl font-extrabold font-poppins text-amber-400">2,360 filtered out</div>
                  </div>
                  <span className="text-xs font-mono text-amber-300">84.4% noise removed</span>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-emerald-300">Confirmed Inside Forest Reserves</div>
                    <div className="text-2xl font-extrabold font-poppins text-emerald-400">437 verified forest fires</div>
                  </div>
                  <Badge variant="success">CONFIRMED_FOREST_ZONE</Badge>
                </div>
              </div>

              <div className="pt-2">
                <NavLink to="/monitoring" className="block">
                  <Button variant="primary" className="w-full" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Inspect Live Forest-Only Map Now
                  </Button>
                </NavLink>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 6. Carbon Footprint Equations & Benchmark */}
      <section id="carbon-math" className="py-20 px-6 lg:px-12 bg-slate-900/40 border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 items-start">
          <Card className="lg:col-span-6 bg-slate-950/80 border-slate-800 p-8 space-y-5">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Scientific Equations</span>
            <h3 className="text-2xl font-poppins font-bold text-white">
              Transparent Mass-Balance CO₂ &amp; Uncertainty Propagation
            </h3>
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 font-mono text-xs text-emerald-300 space-y-2">
              <div><strong className="text-white">Eq. (1)/(5):</strong> E_CO2 = A × B × CF × Cf × (44 / 12)</div>
              <div><strong className="text-white">Eq. (7):</strong> δ_CO2 = √(δ_A² + δ_B² + δ_CF² + δ_EF²) = ±29.4%</div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Rather than outputting a misleading single point estimate, the carbon engine propagates parameter uncertainty across burned area (±15%), biome fuel load (±20%), combustion factor (±15%), and emission conversion (±5%) to produce bounded low-to-high CO₂ ranges.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[11px]">
              {[
                { name: 'Tropical Rainforest', val: '250 t/ha' },
                { name: 'Tropical Dry', val: '180 t/ha' },
                { name: 'Temperate Forest', val: '150 t/ha' },
                { name: 'Boreal Forest', val: '90 t/ha' },
                { name: 'Grassland / Savanna', val: '50 t/ha' },
              ].map((b, i) => (
                <div key={i} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-slate-400">{b.name}</div>
                  <div className="font-bold text-white mt-0.5">{b.val}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-6 bg-slate-950/80 border-slate-800 p-8 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-orange-400 uppercase tracking-widest">Verified Case Study</span>
                <h3 className="text-2xl font-poppins font-bold text-white mt-1">
                  Bandipur Tropical Dry Forest (5.2 ha)
                </h3>
              </div>
              <Badge severity="Critical">Critical Severity</Badge>
            </div>

            <div className="space-y-2.5 text-xs font-mono bg-slate-900/90 p-4 rounded-2xl border border-slate-800">
              <div className="flex justify-between text-slate-300">
                <span>1. Calibrated Burned Area (A):</span>
                <span className="font-bold text-white">5.20 ha (52,000 m²)</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>2. Available Dry Biomass (A × 180 t/ha):</span>
                <span className="font-bold text-white">936.00 tonnes</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>3. Biomass Consumed (CF = 0.50):</span>
                <span className="font-bold text-white">468.00 tonnes</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>4. Carbon Released (Cf = 0.47):</span>
                <span className="font-bold text-white">219.96 tonnes C</span>
              </div>
              <div className="flex justify-between text-orange-400 font-bold border-t border-slate-800 pt-2">
                <span>5. Mean CO₂ Released (× 44/12):</span>
                <span>806.52 tonnes CO₂</span>
              </div>
              <div className="flex justify-between text-emerald-400">
                <span>6. Eq. (7) Uncertainty Bounds (±29.4%):</span>
                <span>569.18 – 1,043.86 t CO₂</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-300 pt-1">
              <span>Equivalent Annual Emissions: <strong className="text-white">175 passenger vehicles</strong></span>
              <NavLink to="/carbon" className="text-emerald-400 font-bold hover:underline flex items-center gap-1">
                Open Carbon Calculator <ArrowRight className="w-3.5 h-3.5" />
              </NavLink>
            </div>
          </Card>
        </div>
      </section>

      {/* 7. Architecture Stack & Verification */}
      <section id="benchmarks" className="py-20 px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Engineering Stack &amp; Proof</span>
          <h2 className="text-3xl font-poppins font-bold text-white mt-2">
            Verified Full-Stack Architecture
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: 'PyTorch + YOLO11n + EigenCAM',
              desc: 'Python 3.12, PyTorch 2.6.0+cu124, Ultralytics YOLO11n, OpenCV & SVD forward-hook XAI overlays.',
              icon: Cpu,
            },
            {
              title: 'FastAPI + 19/19 Pytest Verified',
              desc: 'Asynchronous Python REST endpoints verified across temporal bursts, XAI, geofencing, carbon bounds, and alerts.',
              icon: ShieldAlert,
            },
            {
              title: 'MongoDB + Local Persistent DB',
              desc: 'Motor async MongoDB driver paired with atomic JSON storage fallback so notifications persist even offline.',
              icon: Database,
            },
            {
              title: 'React 18 + TypeScript + Leaflet',
              desc: 'Interactive SPA with real-time scanner, live satellite forest map, analytics charts, and audit PDF/CSV reports.',
              icon: FileText,
            },
          ].map((card, i) => (
            <Card key={i} className="bg-slate-900/70 border-slate-800 p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <card.icon className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white">{card.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 8. Interactive FAQs Section */}
      <section id="faqs" className="py-20 px-6 lg:px-12 bg-slate-900/40 border-t border-slate-800/80">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Project Viva &amp; System FAQs</span>
            <h2 className="text-3xl lg:text-4xl font-poppins font-bold text-white mt-2">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Clear answers covering every technical design decision, model comparison, and safeguard.
            </p>
          </div>

          <div className="space-y-3">
            {PROJECT_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-800 bg-slate-950/80 overflow-hidden transition-colors hover:border-slate-700"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4"
                  >
                    <span className="text-sm font-bold text-white">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-emerald-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-xs text-slate-300 leading-relaxed border-t border-slate-800/70 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 lg:px-12 border-t border-slate-800 text-xs text-slate-400 bg-slate-950">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
              <Trees className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-white text-sm block">ForestGuard AI</span>
              <span className="text-[11px] text-slate-500">AI-Based Forest Fire Detection &amp; Carbon Analysis</span>
            </div>
          </div>
          <p className="text-center">
            Final Year Engineering Capstone Project · Dept. of Computer Science &amp; Business Systems
          </p>
          <div className="flex flex-wrap justify-center gap-5 font-medium">
            <NavLink to="/dashboard" className="hover:text-emerald-400">Dashboard</NavLink>
            <NavLink to="/detection" className="hover:text-emerald-400">Fire Scanner</NavLink>
            <NavLink to="/monitoring" className="hover:text-emerald-400">Satellite Map</NavLink>
            <NavLink to="/carbon" className="hover:text-emerald-400">Carbon Engine</NavLink>
            <NavLink to="/alerts" className="hover:text-emerald-400">Alerts DB</NavLink>
          </div>
        </div>
      </footer>
    </div>
  );
};
