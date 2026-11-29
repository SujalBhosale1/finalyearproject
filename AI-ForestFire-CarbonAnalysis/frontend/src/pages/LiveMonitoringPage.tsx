import React, { useState } from 'react';
import {
  Globe2,
  Video,
  Radio,
  Clock,
  ShieldAlert,
  Flame,
  Layers,
  Thermometer,
  Wind,
  Navigation,
  Eye,
  Maximize2,
} from 'lucide-react';
import { LiveMonitoringMap } from '../components/map/LiveMonitoringMap';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { mockMapMarkers } from '../data/mockData';

export const LiveMonitoringPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'map' | 'drone' | 'camera'>('map');
  const [filterSeverity, setFilterSeverity] = useState('all');

  return (
    <div className="space-y-8">
      {/* Page Title & View Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-poppins font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
            <Globe2 className="w-8 h-8 text-emerald-500 animate-spin" />
            Live Geospatial & Thermal Monitoring
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time interactive GIS map feed, autonomous drone video streaming, and infrared sensor grid.
          </p>
        </div>

        <div className="flex p-1 rounded-2xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('map')}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeTab === 'map' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Interactive GIS Map
          </button>
          <button
            onClick={() => setActiveTab('drone')}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeTab === 'drone' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            🛰️ Drone Telemetry
          </button>
          <button
            onClick={() => setActiveTab('camera')}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeTab === 'camera' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            📹 Tower Cameras
          </button>
        </div>
      </div>

      {/* Main View Area */}
      {activeTab === 'map' && (
        <div className="space-y-6">
          {/* Map Filter Controls Bar */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-slate-500 uppercase tracking-wider">Filter Risk Level:</span>
              {['all', 'critical', 'high'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilterSeverity(f)}
                  className={`px-3 py-1.5 rounded-full capitalize transition-all ${
                    filterSeverity === f
                      ? 'bg-emerald-500 text-white font-bold'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {f === 'all' ? 'All Markers' : f}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="danger" dot>NASA VIIRS / MODIS Live Feed Active</Badge>
            </div>
          </div>

          {/* Map Container */}
          <LiveMonitoringMap selectedFilter={filterSeverity} />
        </div>
      )}

      {/* Drone Telemetry View */}
      {activeTab === 'drone' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-6 relative overflow-hidden bg-slate-950 text-white">
            <CardHeader className="border-slate-800">
              <CardTitle icon={<Radio className="w-5 h-5 text-emerald-400 animate-pulse" />}>
                Autonomous Drone Recon - Flight #D88 Alpha
              </CardTitle>

              <Badge variant="success">Streaming 1080p IR</Badge>
            </CardHeader>

            {/* Video Stream OSD Frame */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-800 h-96 group">
              <img
                src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80"
                alt="Drone Live Stream"
                className="w-full h-full object-cover"
              />

              {/* OSD Telemetry HUD */}
              <div className="absolute inset-0 p-4 pointer-events-none flex flex-col justify-between bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/40 font-mono text-xs text-emerald-400">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div>REC ● 00:42:19</div>
                    <div>LAT: 11.6664° N | LNG: 76.6291° E</div>
                  </div>
                  <div className="text-right space-y-1">
                    <div>ALT: 450m | SPD: 42 km/h</div>
                    <div>BATTERY: 84% [NORMAL]</div>
                  </div>
                </div>

                <div className="flex justify-between items-end">
                  <div className="px-3 py-1 rounded bg-red-600 text-white font-sans font-bold">
                    🔥 HOTSPOT DETECTED (48.5°C)
                  </div>
                  <div className="text-[10px] text-slate-300">FLIR Thermal Sensor Core v2</div>
                </div>
              </div>
            </div>
          </Card>

          {/* Drone Status Panel */}
          <Card className="p-6 space-y-4">
            <CardHeader>
              <CardTitle icon={<Navigation className="w-5 h-5 text-emerald-500" />}>
                Fleet Telemetry
              </CardTitle>
            </CardHeader>
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 space-y-1">
                <span className="font-bold text-slate-900 dark:text-white">Drone Alpha-04</span>
                <p className="text-slate-500">Patrolling Bandipur Reserve Sector 4</p>
                <div className="text-emerald-500 font-mono">Status: Active Recon</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 space-y-1">
                <span className="font-bold text-slate-900 dark:text-white">Drone Beta-02</span>
                <p className="text-slate-500">Stationed at Mudumalai Base Station</p>
                <div className="text-slate-400 font-mono">Status: Recharging (92%)</div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Tower Cameras View */}
      {activeTab === 'camera' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { title: 'Tower Camera #12 - Mudumalai', status: 'Online', temp: '36.8°C', img: 'https://images.unsplash.com/photo-1516214104703-d870798883c5?auto=format&fit=crop&w=600&q=80' },
            { title: 'Tower Camera #04 - Nagarhole', status: 'Warning', temp: '41.2°C', img: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=600&q=80' },
            { title: 'IR Sensor Station #48 - Wayanad', status: 'Online', temp: '31.0°C', img: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80' },
          ].map((cam, idx) => (
            <Card key={idx} className="p-4 space-y-3">
              <div className="relative rounded-xl overflow-hidden h-44">
                <img src={cam.img} alt={cam.title} className="w-full h-full object-cover" />
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-900/80 text-[10px] font-mono text-emerald-400">
                  LIVE ● {cam.temp}
                </div>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-900 dark:text-white">{cam.title}</span>
                <Badge variant={cam.status === 'Online' ? 'success' : 'warning'}>{cam.status}</Badge>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Recent Events & Timeline List */}
      <Card className="p-6">
        <CardHeader>
          <div>
            <CardTitle icon={<Clock className="w-5 h-5 text-emerald-500" />}>
              Live Geospatial Incident Timeline
            </CardTitle>
            <CardDescription>Chronological log of ground thermal breaches and drone reconnaissance.</CardDescription>
          </div>
        </CardHeader>

        <div className="space-y-4">
          {mockMapMarkers.map(event => (
            <div
              key={event.id}
              className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs"
            >
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 dark:text-white">{event.title}</h4>
                  <span className="text-[10px] text-slate-400">{event.updatedAt}</span>
                </div>
                <p className="text-slate-500 dark:text-slate-400">{event.statusText}</p>
                <div className="flex items-center gap-3 pt-1 text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                  <span>Temp: {event.temperatureCelsius}°C</span>
                  <span>Wind: {event.windSpeedKmh} km/h</span>
                </div>
              </div>
              <Badge severity={event.severity}>{event.severity}</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
