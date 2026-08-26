import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  accentColor?: 'emerald' | 'amber' | 'blue' | 'purple' | 'rose' | 'stone';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  accentColor = 'emerald',
}) => {
  const colorMap = {
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    amber: 'bg-amber-50 text-amber-700 border-amber-200/80',
    blue: 'bg-sky-50 text-sky-700 border-sky-200/80',
    purple: 'bg-purple-50 text-purple-700 border-purple-200/80',
    rose: 'bg-rose-50 text-rose-700 border-rose-200/80',
    stone: 'bg-stone-100 text-stone-700 border-stone-200',
  };

  const iconBgMap = {
    emerald: 'bg-emerald-600 text-white',
    amber: 'bg-amber-600 text-white',
    blue: 'bg-sky-600 text-white',
    purple: 'bg-purple-600 text-white',
    rose: 'bg-rose-600 text-white',
    stone: 'bg-stone-700 text-white',
  };

  return (
    <div className={`p-5 rounded-2xl border bg-white shadow-xs transition-all hover:shadow-md ${colorMap[accentColor]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1">{title}</p>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">{value}</h3>
          {subtitle && <p className="text-xs text-stone-600 mt-1 font-medium">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-xl shadow-xs ${iconBgMap[accentColor]}`}>
          {icon}
        </div>
      </div>

      {trend && (
        <div className="mt-3 pt-3 border-t border-stone-200/60 flex items-center gap-1.5 text-xs font-medium">
          <span className={trend.isPositive ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}>
            {trend.isPositive ? '↑' : '↓'} {trend.value}
          </span>
          <span className="text-stone-500">vs last month</span>
        </div>
      )}
    </div>
  );
};
