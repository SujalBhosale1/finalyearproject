import React, { useState, useMemo } from 'react';
import {
  Trees,
  Calculator,
  Car,
  Home,
  Zap,
  TrendingDown,
  Info,
  BarChart2,
  RefreshCw,
  Sparkles,
  BookOpen,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { CarbonTrendChart } from '../components/charts/CarbonTrendChart';
import { mockMonthlyTrends } from '../data/mockData';
import { formatNumber, formatCO2 } from '../utils/formatters';
import { toast } from 'sonner';

export const CarbonPage: React.FC = () => {
  // Calculator Inputs matching Paper Equation (1)
  const [forestType, setForestType] = useState('tropical_dry_forest');
  const [areaBurned, setAreaBurned] = useState(5.2); // ha (Paper benchmark default)
  const [biomassDensity, setBiomassDensity] = useState(180); // t/ha
  const [combustionFactor, setCombustionFactor] = useState(0.50); // CF
  const [carbonFraction, setCarbonFraction] = useState(0.47); // Cf

  // Dynamic Equation (1) Calculations:
  // CO2 (t) = Area (ha) * Biomass (t/ha) * CombustionFactor * CarbonFraction * (44/12)
  const calculationResults = useMemo(() => {
    const dryMatter = areaBurned * biomassDensity;
    const biomassCombusted = dryMatter * combustionFactor;
    const carbonReleased = biomassCombusted * carbonFraction;
    const co2ReleasedTons = carbonReleased * (44.0 / 12.0);

    // IEEE Paper Eq. (7): First-order relative uncertainty propagation
    const relUncertainty = Math.sqrt(0.15 ** 2 + 0.20 ** 2 + 0.15 ** 2 + 0.04 ** 2);
    const co2MinTons = Math.max(0, co2ReleasedTons * (1 - relUncertainty));
    const co2MaxTons = co2ReleasedTons * (1 + relUncertainty);

    // Equivalents (EPA / IPCC)
    const equivalentTreesLost = Math.round(areaBurned * 450); // ~450 trees per hectare
    const equivalentCarsYearly = Math.round(co2ReleasedTons / 4.63); // ~4.63 metric tons CO2 per car/yr
    const equivalentHomesYearly = Math.round(co2ReleasedTons / 7.2); // ~7.2 metric tons CO2 per home/yr

    const severity = co2ReleasedTons > 500 ? 'Critical' : co2ReleasedTons >= 50 ? 'Medium' : 'Low';

    return {
      dryMatter: Math.round(dryMatter * 10) / 10,
      biomassCombusted: Math.round(biomassCombusted * 10) / 10,
      carbonReleased: Math.round(carbonReleased * 100) / 100,
      co2ReleasedTons: Math.round(co2ReleasedTons * 10) / 10,
      co2MinTons: Math.round(co2MinTons * 10) / 10,
      co2MaxTons: Math.round(co2MaxTons * 10) / 10,
      uncertaintyPct: Math.round(relUncertainty * 1000) / 10,
      equivalentTreesLost,
      equivalentCarsYearly,
      equivalentHomesYearly,
      severity,
    };
  }, [areaBurned, biomassDensity, combustionFactor, carbonFraction]);

  const loadCaseStudy = () => {
    setForestType('tropical_dry_forest');
    setAreaBurned(5.2);
    setBiomassDensity(180);
    setCombustionFactor(0.50);
    setCarbonFraction(0.47);
    toast.success('Loaded Section 7 Case Study Benchmark!', {
      description: 'Tropical Dry Forest: 5.2 ha @ 180 t/ha -> 806.5 t CO₂ (~174 cars/year)',
    });
  };

  const handleBiomeSelect = (biomeKey: string) => {
    setForestType(biomeKey);
    switch (biomeKey) {
      case 'tropical_dry_forest':
        setBiomassDensity(180);
        setCombustionFactor(0.50);
        setCarbonFraction(0.47);
        break;
      case 'tropical_rainforest':
        setBiomassDensity(250);
        setCombustionFactor(0.50);
        setCarbonFraction(0.47);
        break;
      case 'temperate_forest':
        setBiomassDensity(150);
        setCombustionFactor(0.45);
        setCarbonFraction(0.47);
        break;
      case 'boreal_forest':
        setBiomassDensity(90);
        setCombustionFactor(0.40);
        setCarbonFraction(0.47);
        break;
      case 'grassland':
        setBiomassDensity(50);
        setCombustionFactor(0.70);
        setCarbonFraction(0.47);
        break;
      case 'shrubland_savannah':
        setBiomassDensity(20);
        setCombustionFactor(0.72);
        setCarbonFraction(0.47);
        break;
      default:
        break;
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-poppins font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
            <Trees className="w-8 h-8 text-emerald-500" />
            Carbon Footprint & Emissions Impact Engine
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Quantify metric tons of CO₂ released into the atmosphere based on Research Paper Equation (1): CO₂ (t) = A × B × CF × Cf × (44/12).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            leftIcon={<BookOpen className="w-4 h-4 text-emerald-500" />}
            onClick={loadCaseStudy}
          >
            Load Paper Case Study (Sec 7)
          </Button>
          <Badge variant="success" dot>Equation (1) Verified</Badge>
        </div>
      </div>

      {/* Large Interactive Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Parameters (5 columns) */}
        <Card className="lg:col-span-5 p-6 space-y-5">
          <CardHeader>
            <CardTitle icon={<Calculator className="w-5 h-5 text-emerald-500" />}>
              Combustion Variables Input
            </CardTitle>
            <CardDescription>Adjust hectares & biome parameters to compute stepwise emissions.</CardDescription>
          </CardHeader>

          <div className="space-y-4 text-xs font-medium">
            {/* Forest Type */}
            <div className="space-y-1.5">
              <label className="text-slate-700 dark:text-slate-300">Forest Biome Type (Table 3)</label>
              <select
                value={forestType}
                onChange={e => handleBiomeSelect(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="tropical_dry_forest">Tropical Dry Forest (180 t/ha, CF=0.50) [Paper Case Study]</option>
                <option value="tropical_rainforest">Tropical Rainforest (250 t/ha, CF=0.50)</option>
                <option value="temperate_forest">Temperate Forest (150 t/ha, CF=0.45)</option>
                <option value="boreal_forest">Boreal Forest (90 t/ha, CF=0.40)</option>
                <option value="grassland">Grassland / Low Biomass (50 t/ha, CF=0.70)</option>
                <option value="shrubland_savannah">Shrubland / Savannah (20 t/ha, CF=0.72)</option>
              </select>
            </div>

            {/* Area Burned Hectares */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <label className="text-slate-700 dark:text-slate-300">Burned Area A (Hectares)</label>
                <span className="font-bold text-emerald-500">{areaBurned} ha</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={250}
                step={0.1}
                value={areaBurned}
                onChange={e => setAreaBurned(parseFloat(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            {/* Biomass Density */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <label className="text-slate-700 dark:text-slate-300">Above-Ground Biomass Density B (t/ha)</label>
                <span className="font-bold text-emerald-500">{biomassDensity} t/ha</span>
              </div>
              <input
                type="range"
                min={20}
                max={300}
                step={5}
                value={biomassDensity}
                onChange={e => setBiomassDensity(parseInt(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            {/* Combustion Factor */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <label className="text-slate-700 dark:text-slate-300">Combustion Factor CF (0.0 - 1.0)</label>
                <span className="font-bold text-emerald-500">{combustionFactor}</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={1.0}
                step={0.01}
                value={combustionFactor}
                onChange={e => setCombustionFactor(parseFloat(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            {/* Carbon Fraction */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <label className="text-slate-700 dark:text-slate-300">Carbon Fraction in Dry Biomass Cf (0.45 - 0.47)</label>
                <span className="font-bold text-emerald-500">{carbonFraction}</span>
              </div>
              <input
                type="range"
                min={0.40}
                max={0.55}
                step={0.01}
                value={carbonFraction}
                onChange={e => setCarbonFraction(parseFloat(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>
          </div>
        </Card>

        {/* Calculated Output Card (7 columns) */}
        <Card className="lg:col-span-7 p-6 flex flex-col justify-between space-y-6 bg-gradient-to-br from-forest-950 via-slate-900 to-slate-950 text-white border-emerald-500/30">
          <CardHeader className="border-slate-800">
            <CardTitle icon={<Sparkles className="w-5 h-5 text-emerald-400" />}>
              Equation (1) Stepwise Derivation Output
            </CardTitle>
            <Badge severity={calculationResults.severity as any}>
              {calculationResults.severity.toUpperCase()} SEVERITY
            </Badge>
          </CardHeader>

          {/* Large Emissions Display */}
          <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-2">
            <div className="text-center sm:text-left space-y-1">
              <span className="text-xs text-slate-400 uppercase tracking-widest font-mono">
                Total CO₂ Released to Atmosphere
              </span>
              <div className="text-4xl lg:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-emerald-400 font-poppins">
                {formatNumber(calculationResults.co2ReleasedTons)} <span className="text-xl font-normal text-slate-400">Tonnes CO₂</span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono">
                Derived via: {areaBurned} ha × {biomassDensity} t/ha × {combustionFactor} × {carbonFraction} × (44/12)
              </p>
              <p className="text-xs text-amber-300/90 font-mono">
                Eq. (7) Uncertainty Range (±{calculationResults.uncertaintyPct}%):{' '}
                <strong>{formatNumber(calculationResults.co2MinTons)} – {formatNumber(calculationResults.co2MaxTons)} t CO₂</strong>
              </p>
            </div>
          </div>

          {/* 4-Step Mathematical Intermediate Cards (Section 7.2) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-[10px] text-slate-400 block uppercase">Step 1: Dry Matter</span>
              <span className="text-sm font-bold text-white">{calculationResults.dryMatter} t</span>
              <span className="text-[9px] text-slate-500 block">A × B</span>
            </div>
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-[10px] text-slate-400 block uppercase">Step 2: Combusted</span>
              <span className="text-sm font-bold text-amber-400">{calculationResults.biomassCombusted} t</span>
              <span className="text-[9px] text-slate-500 block">Dry Matter × CF</span>
            </div>
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-[10px] text-slate-400 block uppercase">Step 3: Carbon (C)</span>
              <span className="text-sm font-bold text-cyan-400">{calculationResults.carbonReleased} t</span>
              <span className="text-[9px] text-slate-500 block">Combusted × Cf</span>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
              <span className="text-[10px] text-emerald-400 block uppercase">Step 4: CO₂ Mass</span>
              <span className="text-sm font-bold text-emerald-400">{calculationResults.co2ReleasedTons} t</span>
              <span className="text-[9px] text-emerald-500/80 block">Carbon × (44/12)</span>
            </div>
          </div>

          {/* Environmental Equivalents Row */}
          <div className="grid grid-cols-3 gap-4 pt-2 border-t border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0">
                <Car className="w-5 h-5" />
              </div>
              <div>
                <span className="text-lg font-bold font-poppins">{formatNumber(calculationResults.equivalentCarsYearly)}</span>
                <span className="block text-[10px] text-slate-400">Cars Driven / Year</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Trees className="w-5 h-5" />
              </div>
              <div>
                <span className="text-lg font-bold font-poppins">{formatNumber(calculationResults.equivalentTreesLost)}</span>
                <span className="block text-[10px] text-slate-400">Canopy Trees Consumed</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
                <Home className="w-5 h-5" />
              </div>
              <div>
                <span className="text-lg font-bold font-poppins">{formatNumber(calculationResults.equivalentHomesYearly)}</span>
                <span className="block text-[10px] text-slate-400">Homes Energy / Year</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Historical Trend Chart Section */}
      <Card className="p-6">
        <CardHeader>
          <CardTitle icon={<BarChart2 className="w-5 h-5 text-emerald-500" />}>
            Regional Carbon Release Trends (Historical Comparison)
          </CardTitle>
          <CardDescription>
            Multi-year tracking of wildfire CO₂ emissions across monitored reserves.
          </CardDescription>
        </CardHeader>

        <div className="h-80 w-full pt-4">
          <CarbonTrendChart data={mockMonthlyTrends} />
        </div>
      </Card>
    </div>
  );
};
