import React from 'react';
import { NavLink } from 'react-router-dom';
import { Cpu, ShieldCheck } from 'lucide-react';

export const MaintenancePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="w-20 h-20 rounded-3xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-6 border border-emerald-500/30 animate-spin">
        <Cpu className="w-10 h-10" />
      </div>

      <h1 className="text-3xl font-poppins font-bold text-white">System Scheduled Maintenance</h1>
      <p className="text-xs text-slate-400 max-w-md mt-2 leading-relaxed">
        Upgrading YOLOv8 Dual Stream Neural Weights to v4.3. Expected completion in 15 minutes.
      </p>

      <div className="mt-8 px-4 py-2 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-emerald-400">
        Status: Satellite Ingestion Paused
      </div>
    </div>
  );
};
