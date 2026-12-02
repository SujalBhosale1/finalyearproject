import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Flame,
  ShieldAlert,
  Trees,
  Activity,
  Cpu,
  Clock,
  Wind,
  Thermometer,
  CloudSun,
  ArrowRight,
  Eye,
  CheckCircle2,
  Sparkles,
  Download,
  AlertTriangle,
} from 'lucide-react';
import { StatCard } from '../components/common/StatCard';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { FireTrendChart } from '../components/charts/FireTrendChart';
import { CarbonTrendChart } from '../components/charts/CarbonTrendChart';
import { SeverityPieChart } from '../components/charts/SeverityPieChart';
import { MiniMapPreview } from '../components/map/MiniMapPreview';
import { mockSystemMetrics, mockWeather, mockDetections } from '../data/mockData';
import { apiFetch } from '../utils/api';
import { formatDate, formatCO2 } from '../utils/formatters';

export const DashboardPage: React.FC = () => {
  const [timeStr, setTimeStr] = useState('');
  const [summary, setSummary] = useState({
    todaysDetections: mockSystemMetrics.todaysDetections,
    activeAlerts: mockSystemMetrics.activeAlerts,
    co2EmissionsTons: mockSystemMetrics.co2EmissionsTons,
    activeModel: 'yolo11n_fire.pt',
    latencyText: '10.8 ms / Frame (92.5 FPS)',
    map50: '0.3932 mAP@0.5',
    precisionPct: '50.25%',
  });
  const [liveWeather, setLiveWeather] = useState({
    temperature: mockWeather.temperature,
    humidity: mockWeather.humidity,
    windSpeed: mockWeather.windSpeed,
    windDirection: mockWeather.windDirection,
    riskCategory: 'HIGH',
    friScore: 74.2,
    description: mockWeather.forecast,
  });
  const [recentDetections, setRecentDetections] = useState(mockDetections);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let active = true;

    apiFetch('/api/v1/analytics/summary')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.summary) return;
        setSummary((prev) => ({
          ...prev,
          todaysDetections: data.summary.total_detections ?? prev.todaysDetections,
          activeAlerts: data.summary.active_alerts_count ?? prev.activeAlerts,
          co2EmissionsTons: data.summary.total_co2_emissions_tonnes ?? prev.co2EmissionsTons,
        }));
      })
      .catch(() => null);

    apiFetch('/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.active_model) return;
        setSummary((prev) => ({ ...prev, activeModel: data.active_model }));
      })
      .catch(() => null);

    apiFetch('/api/v1/satellite/live-weather?latitude=11.6664&longitude=76.6291')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.telemetry) return;
        setLiveWeather({
          temperature: data.telemetry.temperature_c,
          humidity: data.telemetry.relative_humidity_percent,
          windSpeed: data.telemetry.wind_speed_kmh,
          windDirection: `${data.telemetry.wind_direction_degrees ?? 0}°`,
          riskCategory: data.risk_category || 'MODERATE',
          friScore: data.fire_risk_index ?? 40.0,
          description: data.hazard_description || 'Live Open-Meteo grid telemetry active.',
        });
      })
      .catch(() => null);

    apiFetch('/api/v1/detections?limit=5')
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: any[]) => {
        if (!active || !Array.isArray(rows) || rows.length === 0) return;
        const mapped = rows.map((row, idx) => ({
          ...mockDetections[0],
          id: row.id || `DET-${idx + 1}`,
          locationName: row.forest_type ? String(row.forest_type).replace(/_/g, ' ').toUpperCase() : 'Monitored Reserve',
          severity: (row.status === 'active' ? 'Critical' : 'Low') as any,
          confidence: row.detections?.[0]?.confidence ? Math.round(row.detections[0].confidence * 100) : 50,
          estimatedCO2EmissionsTons: row.carbon_footprint?.co2_emissions_tonnes ?? 0,
          cameraSource: row.model_used || 'yolo11n_fire.pt',
          timestamp: row.timestamp || new Date().toISOString(),
        }));
        setRecentDetections(mapped);
      })
      .catch(() => null);

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      {/* Top Banner / System Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-forest-900 via-slate-900 to-slate-950 border border-emerald-500/30 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-full bg-emerald-500/10 blur-3xl rounded-full pointer-events-none" />
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
            <Sparkles className="w-4 h-4 animate-spin" />
            <span>AI Neural Engine Active — {summary.activeModel}</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-poppins font-extrabold tracking-tight">
            Emergency Wildfire Operations Center
          </h1>
          <p className="text-xs text-slate-300">
            Real-time multi-spectral satellite & drone telemetric surveillance with carbon impact auditing.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-right font-mono">
            <div className="text-[10px] text-emerald-300 font-sans uppercase">System UTC Time</div>
            <div className="text-sm font-bold text-white">{timeStr || '11:42:05 PM'}</div>
          </div>
          <NavLink to="/detection">
            <Button variant="primary" rightIcon={<Flame className="w-4 h-4" />}>
              Run CV Upload
            </Button>
          </NavLink>
        </div>
      </div>

      {/* Top Metrics Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Detections"
          value={summary.todaysDetections}
          subtitle="Live backend analytics count"
          change="RTX 4050 GPU"
          changeType="positive"
          icon={<Flame className="w-5 h-5 text-orange-500" />}
          iconBgColor="bg-orange-500/15"
          badgeText="Active"
        />
        <StatCard
          title="Active Alerts"
          value={summary.activeAlerts}
          subtitle="Severity-ranked hazard queue"
          change="Monitored"
          changeType="negative"
          icon={<ShieldAlert className="w-5 h-5 text-red-500" />}
          iconBgColor="bg-red-500/15"
          badgeText="Hotspots"
        />
        <StatCard
          title="CO₂ Released"
          value={formatCO2(summary.co2EmissionsTons)}
          subtitle="Equation (1) cumulative audit"
          change="GFED5/IPCC"
          changeType="positive"
          icon={<Trees className="w-5 h-5 text-emerald-500" />}
          iconBgColor="bg-emerald-500/15"
        />
        <StatCard
          title="Detector Precision"
          value={summary.precisionPct}
          subtitle={`${summary.activeModel} (${summary.map50})`}
          change="208-img test split"
          changeType="positive"
          icon={<Activity className="w-5 h-5 text-teal-500" />}
          iconBgColor="bg-teal-500/15"
          badgeText="YOLO11n"
        />
      </div>

      {/* Second Row: Weather Widget, Mini Map Preview, Model Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Weather & Risk Index */}
        <Card hoverLift className="p-6">
          <CardHeader>
            <CardTitle icon={<CloudSun className="w-5 h-5 text-amber-500" />}>
              Live Weather &amp; Fire Risk (FRI: {liveWeather.friScore})
            </CardTitle>
            <Badge variant={liveWeather.friScore >= 70 ? 'danger' : liveWeather.friScore >= 45 ? 'warning' : 'info'} dot>
              {liveWeather.riskCategory}
            </Badge>
          </CardHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold font-poppins text-slate-900 dark:text-white">
                  {liveWeather.temperature}°C
                </div>
                <div className="text-xs text-slate-500">Bandipur Open-Meteo Live Grid</div>
              </div>
              <div className="text-right space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <Thermometer className="w-3.5 h-3.5 text-orange-500" />
                  <span>Humidity: {liveWeather.humidity}%</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <Wind className="w-3.5 h-3.5 text-blue-500" />
                  <span>Wind: {liveWeather.windSpeed} km/h ({liveWeather.windDirection})</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20 leading-relaxed">
              ⚠️ {liveWeather.description}
            </p>
          </div>
        </Card>

        {/* Small Map Widget */}
        <Card hoverLift className="p-6 flex flex-col justify-between">
          <CardHeader>
            <CardTitle icon={<Flame className="w-5 h-5 text-red-500" />}>
              Hotspot Radar Preview
            </CardTitle>
            <NavLink to="/monitoring" className="text-xs font-semibold text-emerald-500 hover:underline">
              Full Map →
            </NavLink>
          </CardHeader>
          <MiniMapPreview />
        </Card>

        {/* AI Model Architecture Status */}
        <Card hoverLift className="p-6 space-y-3">
          <CardHeader>
            <CardTitle icon={<Cpu className="w-5 h-5 text-emerald-500" />}>
              AI Engine Diagnostics
            </CardTitle>
            <Badge variant="success">Online</Badge>
          </CardHeader>
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500">Model Version</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                {summary.activeModel}
              </span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500">Inference Speed</span>
              <span className="font-semibold text-emerald-500">{summary.latencyText}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500">Active Sensor Nodes</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {mockSystemMetrics.sensorCount} Nodes
              </span>
            </div>
            <div className="flex justify-between items-center py-1">
              <span className="text-slate-500">Drone Patrol Fleets</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {mockSystemMetrics.activeDrones} Autonomous Drones
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Fire Trend Chart */}
        <Card className="lg:col-span-2 p-6">
          <CardHeader>
            <div>
              <CardTitle icon={<Activity className="w-5 h-5 text-emerald-500" />}>
                Monthly Fire Detections vs Forest Saved
              </CardTitle>
              <CardDescription>Multi-month trend analysis of intercepted wildfire outbreaks.</CardDescription>
            </div>
            <Badge variant="info">2026 Season</Badge>
          </CardHeader>
          <FireTrendChart />
        </Card>

        {/* Severity Distribution Pie */}
        <Card className="p-6">
          <CardHeader>
            <div>
              <CardTitle icon={<AlertTriangle className="w-5 h-5 text-orange-500" />}>
                Incident Severity Share
              </CardTitle>
              <CardDescription>Breakdown of low vs critical fire alerts.</CardDescription>
            </div>
          </CardHeader>
          <SeverityPieChart />
        </Card>
      </div>

      {/* Carbon Trend Chart */}
      <Card className="p-6">
        <CardHeader>
          <div>
            <CardTitle icon={<Trees className="w-5 h-5 text-emerald-500" />}>
              CO₂ Footprint Emissions Trend (Metric Tons)
            </CardTitle>
            <CardDescription>Inline carbon impact estimates derived from biomass combustions.</CardDescription>
          </div>
          <NavLink to="/carbon">
            <Button size="sm" variant="outline">
              Open Carbon Calculator →
            </Button>
          </NavLink>
        </CardHeader>
        <CarbonTrendChart />
      </Card>

      {/* Latest Detections Table */}
      <Card className="p-6">
        <CardHeader>
          <div>
            <CardTitle icon={<Flame className="w-5 h-5 text-red-500" />}>
              Latest Computer Vision Detections
            </CardTitle>
            <CardDescription>Live incoming telemetry from drones, satellites, and tower cameras.</CardDescription>
          </div>
          <NavLink to="/detection">
            <Button size="sm" variant="primary">
              Detect New Image / Video
            </Button>
          </NavLink>
        </CardHeader>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Detection ID</th>
                <th className="py-3 px-4">Location Name</th>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-4">Confidence</th>
                <th className="py-3 px-4">Estimated CO₂</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
              {recentDetections.map(det => (
                <tr key={det.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {det.id}
                  </td>
                  <td className="py-3 px-4 text-slate-900 dark:text-slate-100">{det.locationName}</td>
                  <td className="py-3 px-4">
                    <Badge severity={det.severity}>{det.severity}</Badge>
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                    {det.confidence}%
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                    {det.estimatedCO2EmissionsTons.toLocaleString()} Tons
                  </td>
                  <td className="py-3 px-4 text-slate-500">{det.cameraSource}</td>
                  <td className="py-3 px-4 text-slate-400">{formatDate(det.timestamp)}</td>
                  <td className="py-3 px-4 text-right">
                    <NavLink to="/detection">
                      <Button size="sm" variant="ghost" className="!p-1.5">
                        <Eye className="w-4 h-4 text-emerald-500" />
                      </Button>
                    </NavLink>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
