import React from 'react';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  accentColor?: 'indigo' | 'green' | 'amber' | 'navy';
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  accentColor = 'indigo',
}) => {
  const iconWrap: Record<NonNullable<KpiCardProps['accentColor']>, string> = {
    indigo: 'bg-[#EEF2FF] text-[#4F46E5]',
    green: 'bg-[#DCFCE7] text-[#15803D]',
    amber: 'bg-[#FEF3C7] text-[#B45309]',
    navy: 'bg-[#E0E7FF] text-[#1E1B4B]',
  };

  return (
    <div className="card-lift bg-white border border-[#E2E8F0] rounded-lg p-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium text-[#64748B] truncate">{title}</p>
        <p className="mt-1.5 text-2xl font-bold text-[#0F172A] tabular-nums tracking-tight">
          {value}
        </p>
        {subtitle && (
          <p className="mt-1 text-xs text-[#64748B] truncate">{subtitle}</p>
        )}
      </div>
      <div
        className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${iconWrap[accentColor]}`}
        aria-hidden="true"
      >
        {icon}
      </div>
    </div>
  );
};
