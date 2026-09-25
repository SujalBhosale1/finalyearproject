import React, { useState } from 'react';
import {
  Settings,
  User,
  Moon,
  Sun,
  Bell,
  Key,
  Cpu,
  Shield,
  Copy,
  Check,
  Save,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useTheme } from '../contexts/ThemeContext';
import { toast } from 'sonner';

export const SettingsPage: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<'profile' | 'theme' | 'notifications' | 'api' | 'model' | 'security'>('profile');
  const [copiedKey, setCopiedKey] = useState(false);

  // Model sliders
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.85);
  const [smokeSensitivity, setSmokeSensitivity] = useState(0.90);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);

  const apiKey = 'fg_live_99a8b7c6d5e4f3a2b1_v42';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(apiKey);
    setCopiedKey(true);
    toast.success('API Key copied to clipboard');
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleSave = () => {
    toast.success('System settings saved successfully');
  };

  return (
    <div className="space-y-8">
      {/* Title Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-poppins font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
          <Settings className="w-8 h-8 text-emerald-500" />
          System Settings & Platform Configurations
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Manage AI model hyper-parameters, API authentication keys, real-time alert webhooks, and security preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Settings Tabs (3 cols) */}
        <div className="lg:col-span-3 space-y-1 text-xs font-medium">
          {[
            { id: 'profile', label: 'Profile Information', icon: User },
            { id: 'theme', label: 'Theme & Aesthetics', icon: theme === 'dark' ? Moon : Sun },
            { id: 'notifications', label: 'Notification Hooks', icon: Bell },
            { id: 'api', label: 'API Keys & Webhooks', icon: Key },
            { id: 'model', label: 'AI Model Sensitivity', icon: Cpu },
            { id: 'security', label: 'Security & Auth', icon: Shield },
          ].map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left transition-all ${activeTab === t.id
                    ? 'bg-gradient-to-r from-forest-600 to-emerald-600 text-white font-semibold shadow-md'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Settings Body (9 cols) */}
        <div className="lg:col-span-9 space-y-6">
          {activeTab === 'profile' && (
            <Card className="p-6 space-y-6">
              <CardHeader>
                <CardTitle icon={<User className="w-5 h-5 text-emerald-500" />}>
                  Researcher Profile
                </CardTitle>
                <CardDescription>Personal details and institutional affiliation.</CardDescription>
              </CardHeader>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium">
                <div className="space-y-1.5">
                  <label className="text-slate-500">First & Last Name</label>
                  <input
                    type="text"
                    defaultValue="Dr. A. R. Bhosale"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-500">Institutional Email</label>
                  <input
                    type="email"
                    defaultValue="bhosale@forestguard.ai"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-500">Role Designation</label>
                  <input
                    type="text"
                    defaultValue="Lead AI Research Scientist & Capstone Author"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <Button variant="primary" onClick={handleSave} leftIcon={<Save className="w-4 h-4" />}>
                Save Profile Changes
              </Button>
            </Card>
          )}

          {activeTab === 'theme' && (
            <Card className="p-6 space-y-6">
              <CardHeader>
                <CardTitle icon={<Sun className="w-5 h-5 text-amber-500" />}>
                  Display & Theme Options
                </CardTitle>
              </CardHeader>

              <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/80">
                <div className="space-y-0.5">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">Dark Mode Theme</span>
                  <p className="text-xs text-slate-500">Switch between high-contrast dark and clean light SaaS themes.</p>
                </div>
                <Button variant="outline" size="sm" onClick={toggleTheme}>
                  Currently: {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                </Button>
              </div>
            </Card>
          )}

          {activeTab === 'api' && (
            <Card className="p-6 space-y-6">
              <CardHeader>
                <CardTitle icon={<Key className="w-5 h-5 text-emerald-500" />}>
                  API Credentials & Webhook Hooks
                </CardTitle>
                <CardDescription>Integrate with Python FastAPI, PyTorch, or external telemetry nodes.</CardDescription>
              </CardHeader>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-500">Live Secret API Key</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={apiKey}
                    className="flex-1 px-4 py-2.5 font-mono text-xs rounded-xl bg-slate-900 text-emerald-400 border border-slate-800"
                  />
                  <Button variant="primary" size="sm" onClick={copyToClipboard} leftIcon={copiedKey ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}>
                    {copiedKey ? 'Copied' : 'Copy'}
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'model' && (
            <Card className="p-6 space-y-6">
              <CardHeader>
                <CardTitle icon={<Cpu className="w-5 h-5 text-emerald-500" />}>
                  YOLOv8 & CarbonNet Model Sensitivity
                </CardTitle>
              </CardHeader>

              <div className="space-y-4 text-xs font-medium">
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <label className="text-slate-700 dark:text-slate-300">Confidence Threshold</label>
                    <span className="font-bold text-emerald-500">{confidenceThreshold * 100}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={0.99}
                    step={0.01}
                    value={confidenceThreshold}
                    onChange={e => setConfidenceThreshold(parseFloat(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <label className="text-slate-700 dark:text-slate-300">Smoke Plume Gradient Sensitivity</label>
                    <span className="font-bold text-emerald-500">{smokeSensitivity * 100}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={0.99}
                    step={0.01}
                    value={smokeSensitivity}
                    onChange={e => setSmokeSensitivity(parseFloat(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>
              </div>

              <Button variant="primary" onClick={handleSave}>
                Save Model Parameters
              </Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
