import React from 'react';
import {
  CheckCircle2,
  Clock,
  PackageCheck,
  AlertTriangle,
  XCircle,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import { ProformaUnifiedStatus, ReceptionItemStatus } from '../../types';

interface ProformaStatusBadgeProps {
  status: ProformaUnifiedStatus;
}

export const ProformaStatusBadge: React.FC<ProformaStatusBadgeProps> = ({ status }) => {
  const styles: Record<
    ProformaUnifiedStatus,
    { bg: string; text: string; icon: React.ReactNode }
  > = {
    'Pendiente de retiro y pago': {
      bg: 'bg-[#FEF3C7]',
      text: 'text-[#92400E]',
      icon: <Clock className="w-3.5 h-3.5 shrink-0" />,
    },
    'Pendiente de retiro, pagado': {
      bg: 'bg-[#DBEAFE]',
      text: 'text-[#1E40AF]',
      icon: <Wallet className="w-3.5 h-3.5 shrink-0" />,
    },
    'Retirado, pendiente de pago': {
      bg: 'bg-[#EDE9FE]',
      text: 'text-[#5B21B6]',
      icon: <PackageCheck className="w-3.5 h-3.5 shrink-0" />,
    },
    'Retirado y pagado': {
      bg: 'bg-[#DCFCE7]',
      text: 'text-[#166534]',
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
    },
    Cumplida: {
      bg: 'bg-[#CCFBF1]',
      text: 'text-[#0F766E]',
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
    },
  };

  const current = styles[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] text-xs font-medium whitespace-nowrap ${current.bg} ${current.text}`}
    >
      {current.icon}
      <span>{status}</span>
    </span>
  );
};

interface StockTagProps {
  type: 'disponible' | 'comprometido' | 'total';
  value: number;
}

export const StockTag: React.FC<StockTagProps> = ({ type, value }) => {
  const map = {
    disponible: 'bg-[#DCFCE7] text-[#15803D]',
    comprometido: 'bg-[#FEF3C7] text-[#B45309]',
    total: 'bg-[#EEF2FF] text-[#4F46E5]',
  };

  return (
    <span
      className={`inline-flex items-center justify-center min-w-[2.5rem] px-2 py-0.5 rounded-[6px] text-xs font-semibold tabular-nums ${map[type]}`}
    >
      {value}
    </span>
  );
};

interface ReceptionItemStatusBadgeProps {
  status: ReceptionItemStatus;
}

export const ReceptionItemStatusBadge: React.FC<ReceptionItemStatusBadgeProps> = ({
  status,
}) => {
  const config: Record<
    ReceptionItemStatus,
    { label: string; bg: string; text: string; icon: React.ReactNode }
  > = {
    completo: {
      label: 'Completo',
      bg: 'bg-[#DCFCE7]',
      text: 'text-[#15803D]',
      icon: <CheckCircle2 className="w-3 h-3 shrink-0" />,
    },
    parcial: {
      label: 'Parcial',
      bg: 'bg-[#FEF3C7]',
      text: 'text-[#B45309]',
      icon: <AlertTriangle className="w-3 h-3 shrink-0" />,
    },
    faltante: {
      label: 'Faltante',
      bg: 'bg-[#FEE2E2]',
      text: 'text-[#DC2626]',
      icon: <XCircle className="w-3 h-3 shrink-0" />,
    },
    devuelto: {
      label: 'Devuelto',
      bg: 'bg-[#E0F2FE]',
      text: 'text-[#0284C7]',
      icon: <RotateCcw className="w-3 h-3 shrink-0" />,
    },
    perdido: {
      label: 'Perdido',
      bg: 'bg-[#FEE2E2]',
      text: 'text-[#991B1B]',
      icon: <XCircle className="w-3 h-3 shrink-0" />,
    },
  };

  const current = config[status];

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-xs font-medium whitespace-nowrap ${current.bg} ${current.text}`}
    >
      {current.icon}
      <span>{current.label}</span>
    </span>
  );
};
