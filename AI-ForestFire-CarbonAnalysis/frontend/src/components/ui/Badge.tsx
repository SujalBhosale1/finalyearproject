import React from 'react';
import { cn } from '../../utils/cn';
import { SeverityLevel } from '../../types';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'severity';
  severity?: SeverityLevel;
  className?: string;
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  severity,
  className,
  dot = false,
  ...props
}) => {
  let styleClasses = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';

  if (severity) {
    switch (severity) {
      case 'Critical':
        styleClasses = 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30';
        break;
      case 'High':
        styleClasses = 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30';
        break;
      case 'Medium':
        styleClasses = 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30';
        break;
      case 'Low':
      default:
        styleClasses = 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
        break;
    }
  } else {
    switch (variant) {
      case 'success':
        styleClasses = 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30';
        break;
      case 'warning':
        styleClasses = 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30';
        break;
      case 'danger':
        styleClasses = 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30';
        break;
      case 'info':
        styleClasses = 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30';
        break;
    }
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-full border transition-all duration-200',
        styleClasses,
        className
      )}
      {...props}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />}
      {children}
    </span>
  );
};
