import React, { useState } from 'react';
import {
  BarChart3,
  Calendar,
  Filter,
  Flame,
  Globe2,
  TrendingUp,
  PieChart as PieIcon,
  Download,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { FireTrendChart } from '../components/charts/FireTrendChart';
import { CarbonTrendChart } from '../components/charts/CarbonTrendChart';
import { SeverityPieChart } from '../components/charts/SeverityPieChart';
import { toast } from 'sonner';

export const AnalyticsPage: React.FC = () => {
  const [selectedRegion, setSelectedRegion] = useState('All Regions');
  const [selectedSeverity, setSelectedSeverity] = useState('All Severities');
  const [selectedTimeframe, setSelectedTimeframe] = useState('2026 Season');

  return (
    <div className="space-y-8">
      {/* Title & Global Filter Controls Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-poppins font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-emerald-500" />
            Environmental Analytics & AI Insights
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Deep statistical correlation between wildfire outbreak intensity, canopy moisture, and carbon output.
          </p>
        </div>

        <Button
          size="sm"
          variant="outline"
          leftIcon={<Download className="w-4 h-4" />}
          onClick={() => toast.success('Exported analytics raw dataset to CSV')}
        >
          Export Raw Analytics Data
        </Button>
      </div>

      {/* Analytics Multi-Filter Control Bar */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-medium">
          <div className="flex items-center gap-2 text-slate-500 font-bold uppercase tracking-wider">
            <Filter className="w-4 h-4 text-emerald-500" /> Global Filters:
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Region Filter */}
            <select
              value={selectedRegion}
              onChange={e => setSelectedRegion(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100"
            >
              <option value="All Regions">All Bio-Reserves</option>
              <option value="Bandipur">Bandipur National Park</option>
              <option value="Nagarhole">Nagarhole Tiger Reserve</option>
              <option value="Mudumalai">Mudumalai Forest Ridge</option>
            </select>

            {/* Severity Filter */}
            <select
              value={selectedSeverity}
              onChange={e => setSelectedSeverity(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100"
            >
              <option value="All Severities">All Severities</option>
              <option value="Critical">Critical Only</option>
              <option value="High">High Risk</option>
              <option value="Medium">Medium Risk</option>
            </select>

            {/* Timeframe */}
            <select
              value={selectedTimeframe}
              onChange={e => setSelectedTimeframe(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100"
            >
              <option value="2026 Season">Full 2026 Season</option>
              <option value="Q3 2026">Q3 (Jul - Sep)</option>
              <option value="Q2 2026">Q2 (Apr - Jun)</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Grid of Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-6">
          <CardHeader>
            <CardTitle icon={<TrendingUp className="w-5 h-5 text-emerald-500" />}>
              Wildfire Frequency & Area Intervention Trend
            </CardTitle>
            <Badge variant="info">Line / Area</Badge>
          </CardHeader>
          <FireTrendChart />
        </Card>

        <Card className="p-6">
          <CardHeader>
            <CardTitle icon={<BarChart3 className="w-5 h-5 text-emerald-500" />}>
              Monthly Metric Tons CO₂ Emissions Output
            </CardTitle>
            <Badge variant="info">Bar Chart</Badge>
          </CardHeader>
          <CarbonTrendChart />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="p-6">
          <CardHeader>
            <CardTitle icon={<PieIcon className="w-5 h-5 text-emerald-500" />}>
              Incident Severity Proportion
            </CardTitle>
          </CardHeader>
          <SeverityPieChart />
        </Card>

        {/* Spatial Thermal Heatmap Placeholder */}
        <Card className="lg:col-span-2 p-6 flex flex-col justify-between">
          <CardHeader>
            <div>
              <CardTitle icon={<Globe2 className="w-5 h-5 text-orange-500" />}>
                Density Thermal Spatial Heatmap
              </CardTitle>
              <CardDescription>Spatial distribution of thermal hot spots detected via satellite LiDAR.</CardDescription>
            </div>
            <Badge variant="danger">High Thermal Anomaly</Badge>
          </CardHeader>

          <div className="relative h-64 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 p-4 flex items-center justify-center">
            {/* Heatmap Visual Overlay Simulation */}
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900/30 via-orange-600/30 to-red-600/40 blur-2xl animate-pulse" />
            <div className="relative z-10 text-center space-y-2">
              <Flame className="w-10 h-10 text-orange-500 mx-auto animate-bounce" />
              <h4 className="font-bold text-white text-sm">Spatial Hotspot Density Matrix</h4>
              <p className="text-xs text-slate-400">Concentration index highest in Bandipur Sector 4</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
