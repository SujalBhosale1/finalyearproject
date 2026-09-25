import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Search,
  Moon,
  Sun,
  Bell,
  Menu,
  Flame,
  CheckCheck,
  Settings,
  HelpCircle,
  Unlock,
  Github,
  Globe,
} from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAlerts } from '../../contexts/AlertContext';
import { Badge } from '../ui/Badge';

interface NavbarProps {
  onMobileMenuToggle: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMobileMenuToggle }) => {
  const { theme, toggleTheme } = useTheme();
  const { alerts, unreadCount, markAllRead, resolveAlert } = useAlerts();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSystemMenu, setShowSystemMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header className="sticky top-0 z-30 h-18 bg-white/80 dark:bg-slate-925/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 px-4 lg:px-8 flex items-center justify-between transition-colors">
      {/* Left section: Mobile menu button & Search bar */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <button
          onClick={onMobileMenuToggle}
          className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 lg:hidden hover:bg-emerald-500/20"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative w-full max-w-md hidden sm:block">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search regions, camera IDs, alerts, or CO2 metrics..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs lg:text-sm rounded-full bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
          />
        </div>
      </div>

      {/* Center: Live Emergency Status Pill */}
      <div className="hidden xl:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-semibold animate-pulse">
        <span className="w-2 h-2 rounded-full bg-red-500" />
        <Flame className="w-3.5 h-3.5" />
        <span>3 Active Hotspots Monitoring</span>
      </div>

      {/* Right Controls: Open Access Badge, Dark Mode, Notifications */}
      <div className="flex items-center gap-3">
        {/* Open Access Public Badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
          <Unlock className="w-3.5 h-3.5" />
          <span>Open Software Access</span>
        </div>

        {/* Dark Mode Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(prev => !prev);
              setShowSystemMenu(false);
            }}
            className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-emerald-500 transition-colors relative"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900 animate-ping" />
            )}
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl z-50 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-sm text-slate-900 dark:text-white">Alert Notifications</h4>
                  {unreadCount > 0 && <Badge variant="danger">{unreadCount} New</Badge>}
                </div>
                <button
                  onClick={markAllRead}
                  className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 font-medium"
                >
                  <CheckCheck className="w-3 h-3" /> Mark all read
                </button>
              </div>

              <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                {alerts.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-4">No active notifications</p>
                ) : (
                  alerts.slice(0, 5).map(alert => (
                    <div
                      key={alert.id}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs space-y-1 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <Badge severity={alert.severity}>{alert.severity}</Badge>
                        <span className="text-[10px] text-slate-400">{alert.timestamp}</span>
                      </div>
                      <h5 className="font-semibold text-slate-800 dark:text-slate-100">{alert.title}</h5>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                        {alert.message}
                      </p>
                      {alert.status !== 'Resolved' && (
                        <button
                          onClick={() => resolveAlert(alert.id)}
                          className="mt-1.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                        >
                          Resolve Alert →
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="text-center pt-2 border-t border-slate-100 dark:border-slate-800">
                <NavLink
                  to="/alerts"
                  onClick={() => setShowNotifications(false)}
                  className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  View All Alert History & Dispatch →
                </NavLink>
              </div>
            </div>
          )}
        </div>

        {/* Open Platform Info Menu */}
        <div className="relative">
          <button
            onClick={() => {
              setShowSystemMenu(prev => !prev);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-xs font-semibold"
          >
            <Globe className="w-4 h-4 text-emerald-500" />
            <span>Open Source</span>
          </button>

          {showSystemMenu && (
            <div className="absolute right-0 mt-3 w-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl z-50 p-2 space-y-1 text-xs">
              <div className="p-3 border-b border-slate-100 dark:border-slate-800">
                <p className="font-semibold text-slate-900 dark:text-white">ForestGuard AI Engine</p>
                <p className="text-[11px] text-slate-400">Open Access SaaS Platform</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-semibold">
                  Public License (MIT)
                </span>
              </div>

              <NavLink
                to="/settings"
                onClick={() => setShowSystemMenu(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Settings className="w-4 h-4 text-emerald-500" /> System Settings & API
              </NavLink>

              <NavLink
                to="/landing"
                onClick={() => setShowSystemMenu(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <HelpCircle className="w-4 h-4 text-emerald-500" /> Architecture Overview
              </NavLink>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
