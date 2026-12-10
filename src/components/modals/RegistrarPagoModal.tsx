import React, { useEffect, useState } from 'react';
import { CreditCard } from 'lucide-react';
import { PaymentRecord, Proforma } from '../../types';
import {
  calculateProformaBalance,
  calculateProformaTotal,
  formatCurrency,
  formatDateTimeWithSeconds,
  getProformaUnifiedStatus,
} from '../../utils/formatters';
import { Modal } from '../ui/Modal';
import { ProformaStatusBadge } from '../ui/StatusBadge';

interface RegistrarPagoModalProps {
  isOpen: boolean;
  onClose: () => void;
  proforma: Proforma | null;
  onConfirm: (
    proformaId: string,
    monto: number,
    metodo: PaymentRecord['metodo'],
    referencia: string
  ) => void;
}

export const RegistrarPagoModal: React.FC<RegistrarPagoModalProps> = ({
  isOpen,
  onClose,
  proforma,
  onConfirm,
}) => {
  const [monto, setMonto] = useState<string>('');
  const [metodo, setMetodo] = useState<PaymentRecord['metodo']>('Transferencia');
  const [referencia, setReferencia] = useState('');

  const total = proforma ? calculateProformaTotal(proforma) : 0;
  const pagado = proforma ? proforma.pagado : 0;
  const saldo = proforma ? calculateProformaBalance(proforma) : 0;

  useEffect(() => {
    if (!isOpen || !proforma) return;
    const currentSaldo = calculateProformaBalance(proforma);
    setMonto(currentSaldo > 0 ? String(currentSaldo) : '0');
    setMetodo('Transferencia');
    setReferencia('');
  }, [isOpen, proforma]);

  if (!proforma) return null;

  const numericMonto = Number(monto) || 0;
  const isPaidOff = saldo <= 0;
  const isInvalidAmount = numericMonto <= 0 || numericMonto > saldo;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPaidOff || isInvalidAmount) return;
    onConfirm(proforma.id, numericMonto, metodo, referencia.trim() || 'Sin referencia');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Registrar pago · ${proforma.numero}`}
      subtitle={`Cliente: ${proforma.clienteNombre}`}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#64748B]">Estado actual:</span>
          <ProformaStatusBadge status={getProformaUnifiedStatus(proforma)} />
        </div>

        <div className="grid grid-cols-3 gap-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px] p-3 text-center tabular-nums">
          <div>
            <p className="text-[11px] text-[#64748B]">Total</p>
            <p className="text-sm font-bold text-[#1E1B4B] mt-0.5">
              {formatCurrency(total)}
            </p>
          </div>
          <div className="border-x border-[#E2E8F0]">
            <p className="text-[11px] text-[#64748B]">Pagado</p>
            <p className="text-sm font-bold text-[#15803D] mt-0.5">
              {formatCurrency(pagado)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#64748B]">Saldo</p>
            <p className="text-sm font-bold text-[#B45309] mt-0.5">
              {formatCurrency(saldo)}
            </p>
          </div>
        </div>

        {proforma.pagos.length > 0 && (
          <div className="border border-[#E2E8F0] rounded-[6px] p-3">
            <p className="text-xs font-semibold text-[#1E1B4B] mb-2">
              Abonos registrados
            </p>
            <div className="space-y-1.5 max-h-28 overflow-y-auto">
              {proforma.pagos.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between text-xs border-b border-[#F1F5F9] last:border-b-0 pb-1 last:pb-0 tabular-nums"
                >
                  <span className="text-[#64748B]">
                    {formatDateTimeWithSeconds(p.fecha)} · {p.metodo} ({p.referencia})
                  </span>
                  <span className="font-semibold text-[#15803D]">
                    {formatCurrency(p.monto)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#0F172A] mb-1">
              Monto a abonar ($)
            </label>
            <input
              type="number"
              min={0.01}
              max={saldo}
              step="0.01"
              disabled={isPaidOff}
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5] disabled:bg-[#F8FAFC] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#0F172A] mb-1">
              Método de pago
            </label>
            <select
              disabled={isPaidOff}
              value={metodo}
              onChange={(e) => setMetodo(e.target.value as PaymentRecord['metodo'])}
              className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5] disabled:bg-[#F8FAFC]"
            >
              <option value="Transferencia">Transferencia</option>
              <option value="Efectivo">Efectivo</option>
              <option value="Tarjeta">Tarjeta</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#0F172A] mb-1">
            Referencia o comprobante
          </label>
          <input
            type="text"
            disabled={isPaidOff}
            value={referencia}
            onChange={(e) => setReferencia(e.target.value)}
            placeholder="Ej. TRF-91002 o Recibo #105"
            className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5] disabled:bg-[#F8FAFC]"
          />
        </div>

        {isPaidOff && (
          <p className="text-xs font-medium text-[#15803D] bg-[#DCFCE7] px-3 py-2 rounded-[6px]">
            Esta proforma ya está pagada en su totalidad (saldo $0.00).
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-[6px] border border-[#C7D2FE] text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            Cerrar
          </button>
          <button
            type="submit"
            disabled={isPaidOff || isInvalidAmount}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#1E1B4B] hover:bg-[#312E81] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Registrar pago</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
