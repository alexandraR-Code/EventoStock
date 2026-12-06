import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { ToastMessage } from '../../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;

  const styles = {
    exito: {
      bg: 'bg-white border-[#16A34A]',
      icon: <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />,
      title: 'text-[#16A34A]',
    },
    error: {
      bg: 'bg-white border-[#DC2626]',
      icon: <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0" />,
      title: 'text-[#DC2626]',
    },
    aviso: {
      bg: 'bg-white border-[#F59E0B]',
      icon: <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0" />,
      title: 'text-[#B45309]',
    },
    info: {
      bg: 'bg-white border-[#0284C7]',
      icon: <Info className="w-4 h-4 text-[#0284C7] shrink-0" />,
      title: 'text-[#0284C7]',
    },
  };

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] no-print"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const s = styles[toast.type];
        return (
          <div
            key={toast.id}
            className={`border rounded-lg shadow-lg p-3 flex items-start gap-2.5 ${s.bg}`}
          >
            <div className="mt-0.5">{s.icon}</div>
            <div className="flex-1 min-w-0">
              <p className={`text-xs font-semibold ${s.title}`}>{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#64748B] mt-0.5">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Cerrar notificación"
              className="text-[#64748B] hover:text-[#0F172A] p-0.5 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
