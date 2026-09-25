import React from 'react';
import { cn } from '../../utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  glass?: boolean;
  hoverLift?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  glass = true,
  hoverLift = true,
  ...props
}) => {
  return (
    <div
      className={cn(
        'rounded-2xl p-6 transition-all duration-300 relative overflow-hidden',
        glass
          ? 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-soft-lg dark:shadow-slate-950/50'
          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md',
        hoverLift && 'hover:-translate-y-1 hover:shadow-xl dark:hover:border-slate-700/80',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => (
  <div className={cn('flex items-center justify-between mb-4 pb-2 border-b border-slate-100 dark:border-slate-800/60', className)}>
    {children}
  </div>
);

export const CardTitle: React.FC<{ children: React.ReactNode; className?: string; icon?: React.ReactNode }> = ({
  children,
  className,
  icon,
}) => (
  <h3 className={cn('text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2 tracking-tight', className)}>
    {icon && <span className="text-emerald-500">{icon}</span>}
    {children}
  </h3>
);

export const CardDescription: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => (
  <p className={cn('text-xs text-slate-500 dark:text-slate-400 mt-0.5', className)}>
    {children}
  </p>
);
