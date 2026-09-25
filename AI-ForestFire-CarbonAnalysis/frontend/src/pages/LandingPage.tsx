import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Trees,
  Flame,
  ShieldAlert,
  Zap,
  Activity,
  Award,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Globe2,
  FileText,
  Lock,
  ChevronRight,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { mockResearchPapers } from '../data/mockData';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-white overflow-hidden">
      {/* Top Hero Navigation Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-slate-950/70 backdrop-blur-xl border-b border-slate-800/80 px-6 lg:px-12 h-20 flex items-center justify-between">
        <NavLink to="/landing" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-forest-600 via-emerald-500 to-emerald-400 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30">
            <Trees className="w-6 h-6" />
          </div>
          <span className="font-poppins font-bold text-xl tracking-tight text-white flex items-center gap-1">
            Forest<span className="text-emerald-500">Guard</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-sans">
              SaaS
            </span>
          </span>
        </NavLink>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <a href="#how-it-works" className="hover:text-emerald-400 transition-colors">How It Works</a>
          <a href="#features" className="hover:text-emerald-400 transition-colors">Features</a>
          <a href="#technology" className="hover:text-emerald-400 transition-colors">Technology</a>
          <a href="#impact" className="hover:text-emerald-400 transition-colors">Carbon Impact</a>
          <a href="#research" className="hover:text-emerald-400 transition-colors">Research</a>
        </nav>

        <div className="flex items-center gap-3">
          <NavLink to="/login">
            <Button variant="ghost" size="sm" className="text-white hover:text-emerald-400">
              Sign In
            </Button>
          </NavLink>
          <NavLink to="/dashboard">
            <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Launch Dashboard
            </Button>
          </NavLink>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-36 pb-24 px-6 lg:px-12 max-w-7xl mx-auto flex flex-col items-center text-center">
        {/* Animated Background Canvas Ambient Overlay */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-tr from-forest-900/40 via-emerald-600/20 to-orange-600/20 rounded-full blur-[140px] opacity-70 animate-pulse-slow" />
          <img
            src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=2000&q=80"
            alt="Forest Canopy Background"
            className="absolute inset-0 w-full h-full object-cover opacity-15 mix-blend-overlay"
          />
        </div>

        {/* Floating AI Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-8 animate-bounce">
          <Zap className="w-4 h-4 text-emerald-400" />
          <span>Next-Gen Computer Vision & Carbon Analytics Engine</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-poppins font-black tracking-tight text-white leading-[1.1] max-w-5xl">
          Protect Forests Before <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-orange-400 bg-clip-text text-transparent">It's Too Late</span>
        </h1>

        {/* Subheading */}
        <p className="mt-6 text-base sm:text-xl text-slate-300 max-w-3xl leading-relaxed font-normal">
          AI-powered forest fire detection using computer vision with real-time carbon emission analysis. Empowering governments, researchers, and disaster response agencies.
        </p>

        {/* Hero CTA Buttons */}
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <NavLink to="/dashboard">
            <Button size="lg" variant="primary" rightIcon={<ArrowRight className="w-5 h-5" />}>
              Get Started Free
            </Button>
          </NavLink>
          <NavLink to="/monitoring">
            <Button size="lg" variant="glass" leftIcon={<Globe2 className="w-5 h-5 text-emerald-400" />}>
              Explore Live Demo
            </Button>
          </NavLink>
        </div>

        {/* Hero Metric Cards / Statistics */}
        <div className="mt-20 w-full grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
          {[
            { label: 'Detection Accuracy', val: '98.4%', sub: 'Validated by NASA FIRMS', color: 'text-emerald-400' },
            { label: 'Detection Time', val: '< 5 sec', sub: 'Sub-second IR processing', color: 'text-emerald-300' },
            { label: 'Fires Analyzed', val: '1,200+', sub: 'Across 4 Bio-Reserves', color: 'text-orange-400' },
            { label: 'CO₂ Estimated', val: '50M+ Tons', sub: 'Real-time footprint auditing', color: 'text-teal-400' },
          ].map((stat, i) => (
            <div
              key={i}
              className="p-6 rounded-3xl bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 shadow-2xl text-center group hover:border-emerald-500/40 transition-all"
            >
              <div className={`text-3xl lg:text-4xl font-extrabold font-poppins ${stat.color} mb-1 group-hover:scale-105 transition-transform`}>
                {stat.val}
              </div>
              <div className="text-xs font-bold text-slate-200 uppercase tracking-wider">{stat.label}</div>
              <div className="text-[11px] text-slate-400 mt-1">{stat.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 px-6 lg:px-12 bg-slate-900/50 border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Architectural Workflow</span>
            <h2 className="text-3xl lg:text-4xl font-poppins font-bold text-white mt-2">How ForestGuard AI Works</h2>
            <p className="text-sm text-slate-400 mt-3">Autonomous multi-stage pipeline from satellite imagery to ground team dispatch.</p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                step: '01',
                title: 'Data Ingestion',
                desc: 'Continuous streaming from Sentinel-2 satellites, thermal drones, and forest tower cameras.',
                icon: Globe2,
              },
              {
                step: '02',
                title: 'YOLOv8 Computer Vision',
                desc: 'Lightweight neural networks segment smoke plumes and thermal hotspot flame bounding boxes.',
                icon: Cpu,
              },
              {
                step: '03',
                title: 'Carbon Footprint Audit',
                desc: 'Dynamic biomass density integration computes immediate CO₂e released and trees lost.',
                icon: Trees,
              },
              {
                step: '04',
                title: 'Automated Dispatch',
                desc: 'Instant alert notifications sent to forestry department rangers via SMS and dashboard overlays.',
                icon: ShieldAlert,
              },
            ].map((st, idx) => (
              <div key={idx} className="relative p-6 rounded-3xl bg-slate-900 border border-slate-800 text-left hover:border-emerald-500/30 transition-colors group">
                <div className="text-4xl font-extrabold text-slate-800 font-poppins mb-4 group-hover:text-emerald-500/40 transition-colors">
                  {st.step}
                </div>
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
                  <st.icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{st.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Showcase */}
      <section id="features" className="py-24 px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Enterprise SaaS Features</span>
          <h2 className="text-3xl lg:text-4xl font-poppins font-bold text-white mt-2">Engineered for Emergency Operations</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              title: 'Sub-5s Early Fire Detection',
              desc: 'High-speed object detection flags micro smoke plumes before flames break through tree canopies.',
              icon: Flame,
            },
            {
              title: 'Inline CO₂ Impact Analysis',
              desc: 'Convert hectare loss into precise CO₂ metric tons, passenger car equivalents, and tree loss metrics.',
              icon: Trees,
            },
            {
              title: 'Interactive Geospatial Map',
              desc: 'Live Leaflet & Mapbox maps displaying active fire hotspots, drone flight paths, and risk heatmaps.',
              icon: Globe2,
            },
            {
              title: 'Automated Dispatch Alerts',
              desc: 'Instant SMS, email, and webhook alerts to disaster control rooms with GPS coordinates.',
              icon: ShieldAlert,
            },
            {
              title: 'Executive PDF & CSV Reports',
              desc: 'Generate audit-ready carbon impact reports formatted for international carbon offset registries.',
              icon: FileText,
            },
            {
              title: 'API & FastAPI Ready',
              desc: 'Standardized REST API endpoints ready to bridge with python FastAPI backends and IoT sensor networks.',
              icon: Lock,
            },
          ].map((f, i) => (
            <Card key={i} className="bg-slate-900/60 border-slate-800 hover:border-emerald-500/40 p-8">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-6">
                <f.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Technology & Research Papers */}
      <section id="research" className="py-24 px-6 lg:px-12 bg-slate-900/50 border-t border-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Academic & Scientific Backing</span>
              <h2 className="text-3xl font-poppins font-bold text-white mt-2">Peer-Reviewed Research</h2>
            </div>
            <a href="#research" className="mt-4 md:mt-0 text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1">
              View All Publications <ChevronRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {mockResearchPapers.map(paper => (
              <Card key={paper.id} className="bg-slate-900 border-slate-800 p-6 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-semibold text-emerald-400">{paper.journal} ({paper.year})</span>
                  <span>{paper.citationCount} Citations</span>
                </div>
                <h3 className="text-base font-bold text-white">{paper.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{paper.abstract}</p>
                <div className="pt-2 text-xs font-mono text-slate-500">DOI: {paper.doi}</div>
              </Card>
            ))}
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
            <span className="font-bold text-white text-base">ForestGuard AI</span>
          </div>
          <p>© 2026 Dr. A. R. Bhosale — Final Year Engineering Capstone SaaS Project. All Rights Reserved.</p>
          <div className="flex gap-6">
            <NavLink to="/dashboard" className="hover:text-white">Dashboard</NavLink>
            <NavLink to="/login" className="hover:text-white">Sign In</NavLink>
            <NavLink to="/monitoring" className="hover:text-white">Live Map</NavLink>
          </div>
        </div>
      </footer>
    </div>
  );
};
