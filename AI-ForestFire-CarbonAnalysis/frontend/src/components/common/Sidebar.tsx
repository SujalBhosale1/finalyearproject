import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Flame,
  Globe2,
  Trees,
  BarChart3,
  FileSpreadsheet,
  BellRing,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { useAlerts } from '../../contexts/AlertContext';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (val: boolean | ((prev: boolean) => boolean)) => void;
  mobileOpen: boolean;
  setMobileOpen: (val: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}) => {
  const { unreadCount } = useAlerts();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Fire Detection', path: '/detection', icon: Flame, badge: 'AI' },
    { name: 'Live Monitoring', path: '/monitoring', icon: Globe2, badge: 'Live' },
    { name: 'Carbon Analysis', path: '/carbon', icon: Trees },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Reports', path: '/reports', icon: FileSpreadsheet },
    { name: 'Alerts', path: '/alerts', icon: BellRing, alertBadge: unreadCount },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-screen bg-white/90 dark:bg-slate-925/95 backdrop-blur-2xl border-r border-slate-200/80 dark:border-slate-800/80 transition-all duration-300 flex flex-col justify-between shadow-xl',
          collapsed ? 'w-20' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Top Header / Logo */}
        <div>
          <div className="h-18 px-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/70">
            <NavLink to="/dashboard" className="flex items-center gap-3 overflow-hidden py-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-forest-600 via-emerald-500 to-emerald-400 flex items-center justify-center text-white shadow-lg shadow-emerald-600/30 shrink-0">
                <Trees className="w-6 h-6" />
              </div>
              {!collapsed && (
                <div className="flex flex-col">
                  <span className="font-poppins font-bold text-lg leading-tight tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                    Forest<span className="text-emerald-500">Guard</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-500 font-sans font-semibold">
                      Open
                    </span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">Open Software Platform</span>
                </div>
              )}
            </NavLink>

            <button
              onClick={() => setCollapsed(prev => !prev)}
              className="hidden lg:flex w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500/20 text-slate-500 dark:text-slate-400 hover:text-emerald-500 items-center justify-center transition-colors"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1.5 mt-2 overflow-y-auto max-h-[calc(100vh-180px)]">
            {navItems.map(item => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-medium transition-all duration-200 relative group',
                      isActive
                        ? 'bg-gradient-to-r from-forest-600 to-emerald-600 text-white shadow-md shadow-emerald-900/20 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                    )
                  }
                >
                  <Icon className="w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                  {!collapsed && (
                    <span className="truncate flex-1">{item.name}</span>
                  )}
                  {!collapsed && item.badge && (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                      {item.badge}
                    </span>
                  )}
                  {!collapsed && (item.alertBadge ?? 0) > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-red-500 text-white animate-pulse">
                      {item.alertBadge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800/70 space-y-2">
          {!collapsed && (
            <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-900/30 via-slate-900/40 to-slate-950 border border-emerald-500/20 text-xs">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold mb-1">
                <Unlock className="w-4 h-4 text-emerald-400" />
                Open Access Engine
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Public research & emergency monitoring software. No login required.
              </p>
            </div>
          )}

          <NavLink
            to="/landing"
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-emerald-500/10 hover:text-emerald-500 transition-colors"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            {!collapsed && <span>About Platform</span>}
          </NavLink>
        </div>
      </aside>
    </>
  );
};
