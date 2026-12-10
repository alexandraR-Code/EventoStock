import React, { useEffect, useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import {
  Proforma,
  ReceptionItemDetail,
  ReceptionItemStatus,
} from '../../types';
import { Modal } from '../ui/Modal';

interface RegistrarRecepcionModalProps {
  isOpen: boolean;
  onClose: () => void;
  proforma: Proforma | null;
  onConfirm: (
    proformaId: string,
    items: ReceptionItemDetail[],
    notasGenerales: string
  ) => void;
}

const STATUS_OPTIONS: { value: ReceptionItemStatus; label: string }[] = [
  { value: 'completo', label: 'Completo' },
  { value: 'parcial', label: 'Parcial' },
  { value: 'faltante', label: 'Faltante' },
  { value: 'devuelto', label: 'Devuelto' },
  { value: 'perdido', label: 'Perdido' },
];

export const RegistrarRecepcionModal: React.FC<RegistrarRecepcionModalProps> = ({
  isOpen,
  onClose,
  proforma,
  onConfirm,
}) => {
  const [items, setItems] = useState<ReceptionItemDetail[]>([]);
  const [notasGenerales, setNotasGenerales] = useState('');

  useEffect(() => {
    if (!isOpen || !proforma) return;
    setItems(
      proforma.items.map((it) => {
        const delivered = it.cantidadEntregada > 0 ? it.cantidadEntregada : it.cantidadSolicitada;
        return {
          itemId: it.itemId,
          codigo: it.codigo,
          nombre: it.nombre,
          cantidadEntregada: delivered,
          cantidadRecibida: delivered,
          estado: 'completo',
          nota: '',
        };
      })
    );
    setNotasGenerales('');
  }, [isOpen, proforma]);

  if (!proforma) return null;

  const updateRow = (idx: number, patch: Partial<ReceptionItemDetail>) => {
    setItems((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const updated = { ...row, ...patch };
        if (patch.cantidadRecibida !== undefined && patch.estado === undefined) {
          if (patch.cantidadRecibida >= row.cantidadEntregada) {
            updated.estado = 'completo';
          } else if (patch.cantidadRecibida === 0) {
            updated.estado = 'faltante';
          } else {
            updated.estado = 'parcial';
          }
        }
        return updated;
      })
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(proforma.id, items, notasGenerales.trim());
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Registrar recepción · ${proforma.numero}`}
      subtitle={`Cliente: ${proforma.clienteNombre} · Al confirmar, la proforma pasará a "Cumplida"`}
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="border border-[#E2E8F0] rounded-[6px] overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#1E1B4B] text-white">
                <th className="px-3 py-2 text-left font-semibold">Artículo</th>
                <th className="px-3 py-2 text-right font-semibold">Entregado</th>
                <th className="px-3 py-2 text-right font-semibold">Recibido</th>
                <th className="px-3 py-2 text-left font-semibold">Estado</th>
                <th className="px-3 py-2 text-left font-semibold">Nota por ítem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {items.map((row, idx) => (
                <tr key={row.itemId} className="transition-colors hover:bg-[#C7D2FE]">
                  <td className="px-3 py-2">
                    <span className="font-medium text-[#0F172A] block">{row.nombre}</span>
                    <span className="text-[11px] font-mono text-[#64748B]">{row.codigo}</span>
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums font-medium text-[#64748B]">
                    {row.cantidadEntregada}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <input
                      type="number"
                      min={0}
                      max={row.cantidadEntregada}
                      value={row.cantidadRecibida}
                      onChange={(e) =>
                        updateRow(idx, {
                          cantidadRecibida: Math.min(
                            row.cantidadEntregada,
                            Math.max(0, Number(e.target.value))
                          ),
                        })
                      }
                      className="w-20 px-2 py-1 text-right text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5] tabular-nums"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <select
                      value={row.estado}
                      onChange={(e) =>
                        updateRow(idx, {
                          estado: e.target.value as ReceptionItemStatus,
                        })
                      }
                      className="px-2 py-1 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={row.nota}
                      onChange={(e) => updateRow(idx, { nota: e.target.value })}
                      placeholder="Observación opcional..."
                      className="w-full min-w-[140px] px-2 py-1 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#0F172A] mb-1">
            Notas generales de la recepción
          </label>
          <textarea
            rows={2}
            value={notasGenerales}
            onChange={(e) => setNotasGenerales(e.target.value)}
            placeholder="Detalle del estado general del retorno a bodega..."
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
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>Completar recepción</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
