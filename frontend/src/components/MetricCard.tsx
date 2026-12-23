import React, { ReactNode } from 'react';

interface MetricCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: ReactNode;
  variant?: 'blue' | 'amber' | 'red' | 'purple' | 'emerald' | 'slate';
  badge?: string;
  loading?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  variant = 'blue',
  badge,
  loading = false,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'red':
        return {
          iconBg: 'bg-red-50 text-red-600 border-red-100',
          border: 'hover:border-red-300',
          badge: 'bg-red-100 text-red-700'
        };
      case 'amber':
        return {
          iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
          border: 'hover:border-amber-300',
          badge: 'bg-amber-100 text-amber-700'
        };
      case 'emerald':
        return {
          iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
          border: 'hover:border-emerald-300',
          badge: 'bg-emerald-100 text-emerald-700'
        };
      case 'purple':
        return {
          iconBg: 'bg-purple-50 text-purple-600 border-purple-100',
          border: 'hover:border-purple-300',
          badge: 'bg-purple-100 text-purple-700'
        };
      case 'slate':
        return {
          iconBg: 'bg-slate-100 text-slate-600 border-slate-200',
          border: 'hover:border-slate-300',
          badge: 'bg-slate-200 text-slate-700'
        };
      case 'blue':
      default:
        return {
          iconBg: 'bg-neutral-100 text-neutral-700 border-neutral-200',
          border: 'hover:border-neutral-400',
          badge: 'bg-neutral-100 text-neutral-800'
        };
    }
  };

  const styles = getVariantStyles();

  if (loading) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm animate-pulse">
        <div className="flex justify-between items-center mb-3">
          <div className="h-4 w-28 bg-slate-200 rounded"></div>
          <div className="w-10 h-10 bg-slate-200 rounded-lg"></div>
        </div>
        <div className="h-8 w-16 bg-slate-200 rounded mb-2"></div>
        <div className="h-3 w-32 bg-slate-100 rounded"></div>
      </div>
    );
  }

  return (
    <div className={`bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm transition-all duration-200 ${styles.border} group`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</span>
        <div className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-transform group-hover:scale-105 ${styles.iconBg}`}>
          {icon}
        </div>
      </div>
      <div className="mt-3 flex items-baseline justify-between">
        <div className="text-3xl font-bold tracking-tight text-slate-900">{value}</div>
        {badge && (
          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${styles.badge}`}>
            {badge}
          </span>
        )}
      </div>
      {subtitle && (
        <p className="mt-1.5 text-xs text-slate-500 font-normal">{subtitle}</p>
      )}
    </div>
  );
};
