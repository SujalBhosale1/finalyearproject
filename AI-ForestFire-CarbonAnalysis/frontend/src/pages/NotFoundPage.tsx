import React from 'react';
import { NavLink } from 'react-router-dom';
import { Trees, AlertTriangle, ArrowLeft, Home } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="w-20 h-20 rounded-3xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-6 border border-emerald-500/30 animate-bounce">
        <Trees className="w-10 h-10" />
      </div>

      <h1 className="text-6xl font-poppins font-black text-white tracking-tight">404</h1>
      <h2 className="text-xl font-bold text-slate-200 mt-2">Forest Sector Not Found</h2>
      <p className="text-xs text-slate-400 max-w-md mt-2 leading-relaxed">
        The telemetry coordinate or page you requested does not exist or has been relocated by emergency control.
      </p>

      <div className="mt-8 flex gap-4">
        <NavLink to="/dashboard">
          <Button variant="primary" leftIcon={<Home className="w-4 h-4" />}>
            Return to Dashboard
          </Button>
        </NavLink>
      </div>
    </div>
  );
};
