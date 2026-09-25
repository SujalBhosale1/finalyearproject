import React from 'react';
import { NavLink } from 'react-router-dom';
import { ShieldAlert, RefreshCw } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const ErrorPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="w-20 h-20 rounded-3xl bg-red-500/10 text-red-500 flex items-center justify-center mb-6 border border-red-500/30">
        <ShieldAlert className="w-10 h-10" />
      </div>

      <h1 className="text-3xl font-poppins font-bold text-white">Telemetry Synchronization Error</h1>
      <p className="text-xs text-slate-400 max-w-md mt-2 leading-relaxed">
        An unexpected error occurred while communicating with the sensor network.
      </p>

      <div className="mt-6 flex gap-4">
        <Button variant="primary" onClick={() => window.location.reload()} leftIcon={<RefreshCw className="w-4 h-4" />}>
          Reload Application
        </Button>
      </div>
    </div>
  );
};
