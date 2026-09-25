import React, { useState } from 'react';
import {
  BellRing,
  Flame,
  CheckCircle2,
  Trash2,
  Eye,
  ShieldAlert,
  Clock,
  MapPin,
  X,
  Send,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAlerts } from '../contexts/AlertContext';
import { AlertNotification } from '../types';
import { toast } from 'sonner';

export const AlertsPage: React.FC = () => {
  const { alerts, resolveAlert, deleteAlert, markAllRead } = useAlerts();
  const [filter, setFilter] = useState<'all' | 'active' | 'resolved'>('all');
  const [selectedAlert, setSelectedAlert] = useState<AlertNotification | null>(null);

  const filteredAlerts = alerts.filter(a => {
    if (filter === 'active') return a.status !== 'Resolved';
    if (filter === 'resolved') return a.status === 'Resolved';
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-poppins font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
            <BellRing className="w-8 h-8 text-red-500 animate-pulse" />
            Emergency Alerts & Dispatch Center
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Actionable real-time wildfire emergency notifications and responder team dispatch tracking.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button size="sm" variant="outline" onClick={markAllRead}>
            Mark All Read
          </Button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-200 dark:bg-slate-800/80 text-xs font-semibold w-fit">
        {(['all', 'active', 'resolved'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl capitalize transition-all ${
              filter === f
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-white'
            }`}
          >
            {f} Alerts ({alerts.filter(a => (f === 'active' ? a.status !== 'Resolved' : f === 'resolved' ? a.status === 'Resolved' : true)).length})
          </button>
        ))}
      </div>

      {/* Alerts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredAlerts.map(alert => (
          <Card key={alert.id} className="p-6 space-y-4 hover:border-slate-400 dark:hover:border-slate-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge severity={alert.severity}>{alert.severity}</Badge>
                <span className="text-xs font-mono text-slate-400">{alert.id}</span>
              </div>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {alert.timestamp}
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-500 shrink-0" />
                {alert.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {alert.message}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-medium">
              <MapPin className="w-4 h-4 text-emerald-500" />
              <span>Location: {alert.location}</span>
            </div>

            {/* Actions Bar */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {alert.status !== 'Resolved' ? (
                  <Button
                    size="sm"
                    variant="primary"
                    leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                    onClick={() => resolveAlert(alert.id)}
                  >
                    Mark Resolved
                  </Button>
                ) : (
                  <Badge variant="success">Resolved</Badge>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setSelectedAlert(alert)}
                >
                  View Details
                </Button>
              </div>

              <Button
                size="sm"
                variant="ghost"
                className="text-red-500 hover:bg-red-500/10 !p-2"
                onClick={() => deleteAlert(alert.id)}
                title="Delete Alert"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Alert Detail Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <Badge severity={selectedAlert.severity}>{selectedAlert.severity} Severity</Badge>
              <button onClick={() => setSelectedAlert(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="font-bold text-lg text-slate-900 dark:text-white">{selectedAlert.title}</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{selectedAlert.message}</p>

            <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 text-xs space-y-2 font-mono">
              <div>LOCATION: {selectedAlert.location}</div>
              <div>TIMESTAMP: {selectedAlert.timestamp}</div>
              <div>ALERT ID: {selectedAlert.id}</div>
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <Button
                size="sm"
                variant="danger"
                leftIcon={<Send className="w-3.5 h-3.5" />}
                onClick={() => {
                  toast.success('Dispatched local forest ranger squad');
                  setSelectedAlert(null);
                }}
              >
                Dispatch Response Squad
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
