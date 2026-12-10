import React, { useEffect, useState } from 'react';
import { Truck } from 'lucide-react';
import { Proforma } from '../../types';
import { Modal } from '../ui/Modal';

interface RegistrarSalidaModalProps {
  isOpen: boolean;
  onClose: () => void;
  proforma: Proforma | null;
  onConfirm: (
    proformaId: string,
    deliveredMap: Record<string, number>,
    observaciones: string
  ) => void;
}

export const RegistrarSalidaModal: React.FC<RegistrarSalidaModalProps> = ({
  isOpen,
  onClose,
  proforma,
  onConfirm,
}) => {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [observaciones, setObservaciones] = useState('');

  useEffect(() => {
    if (!isOpen || !proforma) return;
    const init: Record<string, number> = {};
    proforma.items.forEach((it) => {
      init[it.itemId] = it.cantidadSolicitada;
    });
    setQuantities(init);
    setObservaciones('');
  }, [isOpen, proforma]);

  if (!proforma) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(proforma.id, quantities, observaciones.trim());
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Registrar salida · ${proforma.numero}`}
      subtitle={`Cliente: ${proforma.clienteNombre}`}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="border border-[#E2E8F0] rounded-[6px] overflow-hidden">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#1E1B4B] text-white">
                <th className="px-3 py-2 text-left font-semibold">Código</th>
                <th className="px-3 py-2 text-left font-semibold">Artículo</th>
                <th className="px-3 py-2 text-right font-semibold">Solicitado</th>
                <th className="px-3 py-2 text-right font-semibold">Se entrega</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {proforma.items.map((item) => {
                const delivered = quantities[item.itemId] ?? item.cantidadSolicitada;
                return (
                  <tr key={item.itemId} className="transition-colors hover:bg-[#C7D2FE]">
                    <td className="px-3 py-2 font-mono text-[11px] text-[#64748B]">
                      {item.codigo}
                    </td>
                    <td className="px-3 py-2 font-medium text-[#0F172A]">
                      {item.nombre}
                      {item.arregloDecorativo && (
                        <span className="block text-[11px] text-[#64748B]">
                          Arreglo: {item.arregloDecorativo}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums font-medium text-[#64748B]">
                      {item.cantidadSolicitada}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <input
                        type="number"
                        min={0}
                        max={item.cantidadSolicitada}
                        value={delivered}
                        onChange={(e) =>
                          setQuantities((prev) => ({
                            ...prev,
                            [item.itemId]: Math.min(
                              item.cantidadSolicitada,
                              Math.max(0, Number(e.target.value))
                            ),
                          }))
                        }
                        className="w-20 px-2 py-1 text-right text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5] tabular-nums"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#0F172A] mb-1">
            Observaciones de despacho
          </label>
          <textarea
            rows={2}
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            placeholder="Ej. Entregado en bodega, vehículo placa ABC-123, firma de conformidad..."
            className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-[6px] border border-[#C7D2FE] text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#1E1B4B] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Confirmar salida</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
