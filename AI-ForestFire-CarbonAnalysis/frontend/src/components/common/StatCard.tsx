import React from 'react';
import { Card } from '../ui/Card';
import { cn } from '../../utils/cn';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: React.ReactNode;
  iconBgColor?: string;
  badgeText?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  change,
  changeType = 'positive',
  icon,
  iconBgColor = 'bg-emerald-500/10 text-emerald-500 dark:bg-emerald-500/20',
  badgeText,
}) => {
  return (
    <Card hoverLift className="flex flex-col justify-between p-5 group">
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </span>
          <div
            className={cn(
              'w-10 h-10 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 shadow-sm',
              iconBgColor
            )}
          >
            {icon}
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <h2 className="text-2xl lg:text-3xl font-poppins font-extrabold text-slate-900 dark:text-white tracking-tight">
            {value}
          </h2>
          {badgeText && (
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              {badgeText}
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-xs">
        {change && (
          <span
            className={cn(
              'font-semibold flex items-center gap-1',
              changeType === 'positive' && 'text-emerald-600 dark:text-emerald-400',
              changeType === 'negative' && 'text-red-600 dark:text-red-400',
              changeType === 'neutral' && 'text-slate-500'
            )}
          >
            {change}
          </span>
        )}
        {subtitle && <span className="text-slate-400 text-[11px] truncate">{subtitle}</span>}
      </div>
    </Card>
  );
};
