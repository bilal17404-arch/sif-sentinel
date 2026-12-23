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
  variant = 'slate',
  badge,
  loading = false,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'red':
        return {
          iconBg: 'bg-rust-50 text-rust-600 border-rust-200',
          border: 'hover:border-rust-200',
          badge: 'bg-rust-50 text-rust-700 border border-rust-200',
        };
      case 'amber':
        return {
          iconBg: 'bg-ochre-50 text-ochre-600 border-ochre-200',
          border: 'hover:border-ochre-200',
          badge: 'bg-ochre-50 text-ochre-700 border border-ochre-200',
        };
      case 'emerald':
        return {
          iconBg: 'bg-forest-50 text-forest border-forest-200',
          border: 'hover:border-forest-300',
          badge: 'bg-forest-50 text-forest border border-forest-200',
        };
      case 'purple':
        return {
          iconBg: 'bg-electric-50 text-electric-700 border-electric-200',
          border: 'hover:border-electric-400',
          badge: 'bg-electric-50 text-electric-700 border border-electric-200',
        };
      case 'blue':
        return {
          iconBg: 'bg-sand-100 text-forest border-sand-300',
          border: 'hover:border-sand-400',
          badge: 'bg-sand-100 text-forest border border-sand-300',
        };
      case 'slate':
      default:
        return {
          iconBg: 'bg-sand-100 text-forest border-sand-300',
          border: 'hover:border-sand-400',
          badge: 'bg-sand-100 text-forest border border-sand-300',
        };
    }
  };

  const styles = getVariantStyles();

  if (loading) {
    return (
      <div className="bg-sand-50 border border-sand-300 rounded-xl p-5 shadow-card animate-pulse">
        <div className="flex justify-between items-center mb-3">
          <div className="h-3.5 w-24 bg-sand-200 rounded" />
          <div className="w-9 h-9 bg-sand-200 rounded-lg" />
        </div>
        <div className="h-8 w-14 bg-sand-200 rounded mb-2" />
        <div className="h-3 w-28 bg-sand-100 rounded" />
      </div>
    );
  }

  return (
    <div
      className={`bg-sand-50 border border-sand-300 rounded-xl p-5 shadow-card hover:shadow-card-hover transition-all duration-200 ${styles.border} group flex flex-col justify-between`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-sand-700 leading-tight">
          {title}
        </span>
        <div
          className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${styles.iconBg}`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <div className="text-3xl font-bold tracking-tight text-forest font-sans">
          {value}
        </div>
        {badge && (
          <span className={`text-[10.5px] font-semibold px-2 py-0.5 rounded whitespace-nowrap ${styles.badge}`}>
            {badge}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1.5 text-[11.5px] text-sand-600 font-normal">
          {subtitle}
        </p>
      )}
    </div>
  );
};
