import React from 'react';
import { Printer } from 'lucide-react';
import { Proforma } from '../../types';
import {
  calculateProformaBalance,
  calculateProformaTotal,
  formatCurrency,
  formatDate,
  getProformaUnifiedStatus,
} from '../../utils/formatters';
import { Logo } from '../ui/Logo';
import { Modal } from '../ui/Modal';
import { ProformaStatusBadge } from '../ui/StatusBadge';

interface ProformaPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  proforma: Proforma | null;
}

export const ProformaPrintModal: React.FC<ProformaPrintModalProps> = ({
  isOpen,
  onClose,
  proforma,
}) => {
  if (!proforma) return null;

  const itemsSubtotal = proforma.items.reduce(
    (sum, item) => sum + item.cantidadSolicitada * item.precioUnitario,
    0
  );
  const globalFee =
    proforma.precioGlobalPorUnidad && proforma.precioGlobalPorUnidad > 0
      ? proforma.duracion * proforma.precioGlobalPorUnidad
      : 0;
  const total = calculateProformaTotal(proforma);
  const saldo = calculateProformaBalance(proforma);
  const status = getProformaUnifiedStatus(proforma);

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={`Vista de impresión · ${proforma.numero}`}
        subtitle="Formato oficial para entrega o envío al cliente"
        size="lg"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
            <ProformaStatusBadge status={status} />
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[#1E1B4B] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir proforma</span>
            </button>
          </div>

          {/* Printable document body */}
          <div className="border border-[#E2E8F0] rounded-[6px] p-6 bg-white text-[#0F172A] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div>
                <Logo variant="dark" size="md" />
                <p className="text-xs text-[#64748B] mt-1.5">
                  Mobiliario, Mantelería y Decoración para Eventos
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-xs text-[#64748B]">Proforma de Alquiler</p>
                <p className="text-lg font-bold text-[#1E1B4B] tabular-nums">
                  {proforma.numero}
                </p>
                <p className="text-xs text-[#64748B] tabular-nums">
                  Emisión: {formatDate(proforma.fechaCreacion)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#F8FAFC] p-3.5 rounded-[6px] border border-[#E2E8F0]">
              <div className="space-y-1">
                <p className="font-semibold text-[#1E1B4B]">Cliente</p>
                <p className="font-medium text-[#0F172A]">{proforma.clienteNombre}</p>
                <p className="text-[#64748B]">
                  Tel: {proforma.clienteTelefono || 'No registrado'}
                </p>
                <p className="text-[#64748B]">
                  Correo: {proforma.clienteCorreo || 'No registrado'}
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-[#1E1B4B]">Condiciones del alquiler</p>
                <p className="text-[#0F172A] tabular-nums">
                  Fecha del evento: <strong>{formatDate(proforma.fechaEvento)}</strong>
                </p>
                <p className="text-[#64748B] tabular-nums">
                  Duración: {proforma.duracion}{' '}
                  {proforma.unidadAlquiler === 'dias' ? 'día(s)' : 'hora(s)'}
                </p>
                {proforma.precioGlobalPorUnidad ? (
                  <p className="text-[#64748B] tabular-nums">
                    Tarifa global: {formatCurrency(proforma.precioGlobalPorUnidad)} /{' '}
                    {proforma.unidadAlquiler === 'dias' ? 'día' : 'hora'}
                  </p>
                ) : null}
              </div>
            </div>

            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-[#1E1B4B] text-white">
                  <th className="px-3 py-2 text-left font-semibold">Código</th>
                  <th className="px-3 py-2 text-left font-semibold">Artículo</th>
                  <th className="px-3 py-2 text-left font-semibold">Arreglo</th>
                  <th className="px-3 py-2 text-right font-semibold">Cant.</th>
                  <th className="px-3 py-2 text-right font-semibold">P. Unit.</th>
                  <th className="px-3 py-2 text-right font-semibold">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {proforma.items.map((item, index) => (
                  <tr key={`${item.itemId}-${index}`}>
                    <td className="px-3 py-2 font-mono text-[11px] text-[#64748B]">
                      {item.codigo}
                    </td>
                    <td className="px-3 py-2 font-medium">{item.nombre}</td>
                    <td className="px-3 py-2 text-[#64748B]">
                      {item.arregloDecorativo || '—'}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {item.cantidadSolicitada}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {formatCurrency(item.precioUnitario)}
                    </td>
                    <td className="px-3 py-2 text-right font-semibold tabular-nums">
                      {formatCurrency(item.cantidadSolicitada * item.precioUnitario)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex flex-col sm:flex-row justify-between gap-4 pt-3 border-t border-[#E2E8F0]">
              <div className="text-[11px] text-[#64748B] max-w-sm space-y-1">
                <p className="font-semibold text-[#0F172A]">Observaciones</p>
                <p>
                  El mobiliario debe devolverse en las condiciones entregadas. Cualquier
                  faltante o daño mayor se registrará en la recepción final.
                </p>
              </div>
              <div className="w-full sm:w-64 space-y-1.5 text-xs tabular-nums">
                <div className="flex justify-between text-[#64748B]">
                  <span>Subtotal artículos:</span>
                  <span>{formatCurrency(itemsSubtotal)}</span>
                </div>
                {globalFee > 0 && (
                  <div className="flex justify-between text-[#64748B]">
                    <span>Tarifa global tiempo:</span>
                    <span>{formatCurrency(globalFee)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-[#1E1B4B] border-t border-[#E2E8F0] pt-1.5">
                  <span>Total proforma:</span>
                  <span>{formatCurrency(total)}</span>
                </div>
                <div className="flex justify-between text-[#15803D]">
                  <span>Total pagado:</span>
                  <span>{formatCurrency(proforma.pagado)}</span>
                </div>
                <div className="flex justify-between font-semibold text-[#0F172A]">
                  <span>Saldo pendiente:</span>
                  <span>{formatCurrency(saldo)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Dedicated print-only mirror when browser print runs */}
      <div className="hidden print-only p-8 bg-white text-[#0F172A]">
        <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-4 mb-5">
          <div>
            <Logo variant="dark" size="lg" />
            <p className="text-xs text-[#64748B] mt-1">
              Mobiliario, Mantelería y Decoración para Eventos
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-[#64748B]">Proforma Oficial</p>
            <p className="text-xl font-bold text-[#1E1B4B] tabular-nums">{proforma.numero}</p>
            <p className="text-xs text-[#64748B] tabular-nums">
              Fecha: {formatDate(proforma.fechaCreacion)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs mb-5 p-3 border border-[#E2E8F0] rounded">
          <div>
            <p className="font-bold text-[#1E1B4B]">Cliente: {proforma.clienteNombre}</p>
            <p>Teléfono: {proforma.clienteTelefono || '—'}</p>
            <p>Correo: {proforma.clienteCorreo || '—'}</p>
          </div>
          <div>
            <p>Fecha evento: {formatDate(proforma.fechaEvento)}</p>
            <p>
              Duración: {proforma.duracion}{' '}
              {proforma.unidadAlquiler === 'dias' ? 'día(s)' : 'hora(s)'}
            </p>
            <p>Estado: {status}</p>
          </div>
        </div>

        <table className="w-full border-collapse text-xs mb-6">
          <thead>
            <tr className="border-b-2 border-[#1E1B4B] text-[#1E1B4B]">
              <th className="py-2 text-left">Código</th>
              <th className="py-2 text-left">Artículo</th>
              <th className="py-2 text-left">Arreglo</th>
              <th className="py-2 text-right">Cant.</th>
              <th className="py-2 text-right">P. Unit.</th>
              <th className="py-2 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {proforma.items.map((item, idx) => (
              <tr key={idx}>
                <td className="py-2">{item.codigo}</td>
                <td className="py-2">{item.nombre}</td>
                <td className="py-2">{item.arregloDecorativo || '—'}</td>
                <td className="py-2 text-right tabular-nums">{item.cantidadSolicitada}</td>
                <td className="py-2 text-right tabular-nums">
                  {formatCurrency(item.precioUnitario)}
                </td>
                <td className="py-2 text-right tabular-nums font-semibold">
                  {formatCurrency(item.cantidadSolicitada * item.precioUnitario)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="w-64 space-y-1 text-xs tabular-nums">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{formatCurrency(itemsSubtotal)}</span>
            </div>
            {globalFee > 0 && (
              <div className="flex justify-between">
                <span>Tarifa global:</span>
                <span>{formatCurrency(globalFee)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-sm border-t border-[#1E1B4B] pt-1">
              <span>Total:</span>
              <span>{formatCurrency(total)}</span>
            </div>
            <div className="flex justify-between">
              <span>Pagado:</span>
              <span>{formatCurrency(proforma.pagado)}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Saldo:</span>
              <span>{formatCurrency(saldo)}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
