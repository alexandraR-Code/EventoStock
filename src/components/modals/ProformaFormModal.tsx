import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Plus, Trash2 } from 'lucide-react';
import {
  InventoryItem,
  Proforma,
  ProformaItem,
  RentalDurationUnit,
} from '../../types';
import {
  calculateProformaTotal,
  formatCurrency,
  getAvailableStock,
} from '../../utils/formatters';
import { Modal } from '../ui/Modal';

interface ProformaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  inventory: InventoryItem[];
  editingProforma?: Proforma | null;
  nextProformaNumber: string;
  onSave: (data: {
    id?: string;
    numero: string;
    clienteNombre: string;
    clienteTelefono: string;
    clienteCorreo: string;
    fechaEvento: string;
    unidadAlquiler: RentalDurationUnit;
    duracion: number;
    precioGlobalPorUnidad?: number;
    items: ProformaItem[];
  }) => void;
}

export const ProformaFormModal: React.FC<ProformaFormModalProps> = ({
  isOpen,
  onClose,
  inventory,
  editingProforma,
  nextProformaNumber,
  onSave,
}) => {
  const [clienteNombre, setClienteNombre] = useState('');
  const [clienteTelefono, setClienteTelefono] = useState('');
  const [clienteCorreo, setClienteCorreo] = useState('');
  const [fechaEvento, setFechaEvento] = useState('2026-12-15');
  const [unidadAlquiler, setUnidadAlquiler] = useState<RentalDurationUnit>('dias');
  const [duracion, setDuracion] = useState<number>(1);
  const [precioGlobalPorUnidad, setPrecioGlobalPorUnidad] = useState<string>('');
  const [rows, setRows] = useState<ProformaItem[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    if (editingProforma) {
      setClienteNombre(editingProforma.clienteNombre);
      setClienteTelefono(editingProforma.clienteTelefono);
      setClienteCorreo(editingProforma.clienteCorreo);
      setFechaEvento(editingProforma.fechaEvento);
      setUnidadAlquiler(editingProforma.unidadAlquiler);
      setDuracion(editingProforma.duracion);
      setPrecioGlobalPorUnidad(
        editingProforma.precioGlobalPorUnidad
          ? String(editingProforma.precioGlobalPorUnidad)
          : ''
      );
      setRows(editingProforma.items.map((it) => ({ ...it })));
    } else {
      const firstItem = inventory[0];
      setClienteNombre('');
      setClienteTelefono('');
      setClienteCorreo('');
      setFechaEvento('2026-12-15');
      setUnidadAlquiler('dias');
      setDuracion(1);
      setPrecioGlobalPorUnidad('');
      setRows(
        firstItem
          ? [
              {
                itemId: firstItem.id,
                codigo: firstItem.codigo,
                nombre: firstItem.nombre,
                cantidadSolicitada: 1,
                cantidadEntregada: 0,
                precioUnitario: firstItem.costo,
                arregloDecorativo: '',
              },
            ]
          : []
      );
    }
  }, [isOpen, editingProforma, inventory]);

  // Compute max available per item (including quantities already held by editingProforma if active)
  const getMaxAvailableForItem = (itemId: string): number => {
    const inv = inventory.find((i) => i.id === itemId);
    if (!inv) return 0;
    const baseAvailable = getAvailableStock(inv);
    if (editingProforma && !editingProforma.cumplida) {
      const prevQty = editingProforma.items
        .filter((it) => it.itemId === itemId)
        .reduce((sum, it) => sum + it.cantidadSolicitada, 0);
      return baseAvailable + prevQty;
    }
    return baseAvailable;
  };

  // Aggregate requested qty per itemId across rows (in case user picks same item twice)
  const stockConflicts = useMemo(() => {
    const qtyByItem = new Map<string, number>();
    rows.forEach((r) => {
      qtyByItem.set(r.itemId, (qtyByItem.get(r.itemId) || 0) + (r.cantidadSolicitada || 0));
    });

    const conflicts: string[] = [];
    qtyByItem.forEach((reqQty, itemId) => {
      const maxAvail = getMaxAvailableForItem(itemId);
      const inv = inventory.find((i) => i.id === itemId);
      if (inv && reqQty > maxAvail) {
        conflicts.push(
          `${inv.nombre} (${inv.codigo}): solicitas ${reqQty}, disponible ${maxAvail}.`
        );
      }
    });
    return conflicts;
  }, [rows, inventory, editingProforma]);

  const parsedGlobalRate = precioGlobalPorUnidad ? Number(precioGlobalPorUnidad) : 0;

  const liveItemsSubtotal = useMemo(
    () =>
      rows.reduce(
        (sum, r) => sum + (Number(r.cantidadSolicitada) || 0) * (Number(r.precioUnitario) || 0),
        0
      ),
    [rows]
  );

  const liveTotal = useMemo(
    () =>
      calculateProformaTotal({
        items: rows,
        duracion: Number(duracion) || 1,
        precioGlobalPorUnidad: parsedGlobalRate > 0 ? parsedGlobalRate : undefined,
      }),
    [rows, duracion, parsedGlobalRate]
  );

  const handleAddRow = () => {
    const unused = inventory.find((inv) => !rows.some((r) => r.itemId === inv.id)) || inventory[0];
    if (!unused) return;
    setRows((prev) => [
      ...prev,
      {
        itemId: unused.id,
        codigo: unused.codigo,
        nombre: unused.nombre,
        cantidadSolicitada: 1,
        cantidadEntregada: 0,
        precioUnitario: unused.costo,
        arregloDecorativo: '',
      },
    ]);
  };

  const handleRemoveRow = (idx: number) => {
    setRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleChangeRowItem = (idx: number, newItemId: string) => {
    const inv = inventory.find((i) => i.id === newItemId);
    if (!inv) return;
    setRows((prev) =>
      prev.map((r, i) =>
        i === idx
          ? {
              ...r,
              itemId: inv.id,
              codigo: inv.codigo,
              nombre: inv.nombre,
              precioUnitario: inv.costo,
            }
          : r
      )
    );
  };

  const handleUpdateRow = (idx: number, patch: Partial<ProformaItem>) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const hasInvalidQty = rows.some((r) => !r.cantidadSolicitada || r.cantidadSolicitada <= 0);
  const canSubmit =
    clienteNombre.trim().length > 0 &&
    rows.length > 0 &&
    !hasInvalidQty &&
    stockConflicts.length === 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    onSave({
      id: editingProforma?.id,
      numero: editingProforma ? editingProforma.numero : nextProformaNumber,
      clienteNombre: clienteNombre.trim(),
      clienteTelefono: clienteTelefono.trim(),
      clienteCorreo: clienteCorreo.trim(),
      fechaEvento,
      unidadAlquiler,
      duracion: Math.max(1, Number(duracion) || 1),
      precioGlobalPorUnidad: parsedGlobalRate > 0 ? parsedGlobalRate : undefined,
      items: rows.map((r) => ({
        ...r,
        cantidadSolicitada: Math.max(1, Number(r.cantidadSolicitada) || 1),
        precioUnitario: Math.max(0, Number(r.precioUnitario) || 0),
        arregloDecorativo: r.arregloDecorativo?.trim() || undefined,
      })),
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        editingProforma
          ? `Editar proforma ${editingProforma.numero}`
          : `Nueva proforma ${nextProformaNumber}`
      }
      subtitle="Completa los datos del cliente, duración y artículos a reservar."
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Sección 1: Datos del cliente */}
        <section className="border border-[#E2E8F0] rounded-[6px] p-3.5 bg-[#F8FAFC]">
          <h3 className="text-xs font-semibold text-[#1E1B4B] mb-2.5">
            1. Datos del cliente y evento
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Nombre o empresa *
              </label>
              <input
                type="text"
                required
                value={clienteNombre}
                onChange={(e) => setClienteNombre(e.target.value)}
                placeholder="Ej. Eventos La Toscana"
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Teléfono
              </label>
              <input
                type="text"
                value={clienteTelefono}
                onChange={(e) => setClienteTelefono(e.target.value)}
                placeholder="555-0100"
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Correo electrónico
              </label>
              <input
                type="email"
                value={clienteCorreo}
                onChange={(e) => setClienteCorreo(e.target.value)}
                placeholder="cliente@ejemplo.demo"
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Fecha del evento
              </label>
              <input
                type="date"
                value={fechaEvento}
                onChange={(e) => setFechaEvento(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5] tabular-nums"
              />
            </div>
          </div>
        </section>

        {/* Sección 2: Alquiler global */}
        <section className="border border-[#E2E8F0] rounded-[6px] p-3.5 bg-[#F8FAFC]">
          <h3 className="text-xs font-semibold text-[#1E1B4B] mb-2.5">
            2. Alquiler global
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Modalidad de tiempo
              </label>
              <select
                value={unidadAlquiler}
                onChange={(e) => setUnidadAlquiler(e.target.value as RentalDurationUnit)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
              >
                <option value="dias">Por días</option>
                <option value="horas">Por horas</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Duración ({unidadAlquiler === 'dias' ? 'días' : 'horas'})
              </label>
              <input
                type="number"
                min={1}
                value={duracion}
                onChange={(e) => setDuracion(Math.max(1, Number(e.target.value)))}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Precio por {unidadAlquiler === 'dias' ? 'día' : 'hora'} (opcional)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={precioGlobalPorUnidad}
                onChange={(e) => setPrecioGlobalPorUnidad(e.target.value)}
                placeholder="0.00 (opcional)"
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5] tabular-nums"
              />
            </div>
          </div>
        </section>

        {/* Sección 3: Ítems dinámicos */}
        <section className="border border-[#E2E8F0] rounded-[6px] p-3.5">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h3 className="text-xs font-semibold text-[#1E1B4B]">
              3. Detalle de ítems solicitados
            </h3>
            <button
              type="button"
              onClick={handleAddRow}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#EEF2FF] text-[#4F46E5] hover:bg-[#E0E7FF] text-xs font-semibold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Agregar ítem</span>
            </button>
          </div>

          {stockConflicts.length > 0 && (
            <div className="mb-3 p-3 rounded-[6px] bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0 text-[#B45309]" />
                <span>Stock insuficiente — guardado bloqueado</span>
              </div>
              <ul className="list-disc pl-5 space-y-0.5 tabular-nums">
                {stockConflicts.map((msg) => (
                  <li key={msg}>{msg}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-2">
            {rows.map((row, idx) => {
              const maxAvail = getMaxAvailableForItem(row.itemId);
              const rowExceeds = row.cantidadSolicitada > maxAvail;
              const subtotal = (row.cantidadSolicitada || 0) * (row.precioUnitario || 0);

              return (
                <div
                  key={`${row.itemId}-${idx}`}
                  className={`grid grid-cols-1 md:grid-cols-12 gap-2 items-end p-2.5 rounded-[6px] border ${
                    rowExceeds
                      ? 'border-[#DC2626] bg-[#FEE2E2]/40'
                      : 'border-[#E2E8F0] bg-[#F8FAFC]'
                  }`}
                >
                  <div className="md:col-span-4">
                    <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                      Artículo (Disp: {maxAvail})
                    </label>
                    <select
                      value={row.itemId}
                      onChange={(e) => handleChangeRowItem(idx, e.target.value)}
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
                    >
                      {inventory.map((inv) => (
                        <option key={inv.id} value={inv.id}>
                          {inv.codigo} — {inv.nombre} (Disp: {getMaxAvailableForItem(inv.id)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                      Cantidad
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={row.cantidadSolicitada}
                      onChange={(e) =>
                        handleUpdateRow(idx, {
                          cantidadSolicitada: Math.max(0, Number(e.target.value)),
                        })
                      }
                      className={`w-full px-2 py-1.5 text-xs bg-white border rounded-[6px] focus:outline-none tabular-nums ${
                        rowExceeds
                          ? 'border-[#DC2626] text-[#DC2626] font-semibold'
                          : 'border-[#E2E8F0] focus:border-[#4F46E5]'
                      }`}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                      Precio unit.
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={row.precioUnitario}
                      onChange={(e) =>
                        handleUpdateRow(idx, {
                          precioUnitario: Math.max(0, Number(e.target.value)),
                        })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5] tabular-nums"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                      Arreglo (opc.)
                    </label>
                    <input
                      type="text"
                      value={row.arregloDecorativo || ''}
                      onChange={(e) =>
                        handleUpdateRow(idx, { arregloDecorativo: e.target.value })
                      }
                      placeholder="Ej. Lazo dorado"
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
                    />
                  </div>

                  <div className="md:col-span-2 flex items-center justify-between gap-2 pb-1">
                    <div className="text-right flex-1">
                      <span className="block text-[10px] text-[#64748B]">Subtotal</span>
                      <span className="text-xs font-bold text-[#0F172A] tabular-nums">
                        {formatCurrency(subtotal)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(idx)}
                      disabled={rows.length <= 1}
                      aria-label="Eliminar fila"
                      className="p-1.5 rounded-[6px] text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEE2E2] disabled:opacity-40 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Totales en vivo y acciones */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#E2E8F0]">
          <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
            <span className="text-[#64748B]">
              Subtotal ítems:{' '}
              <strong className="text-[#0F172A]">
                {formatCurrency(liveItemsSubtotal)}
              </strong>
            </span>
            {parsedGlobalRate > 0 && (
              <span className="text-[#64748B]">
                Cargo global ({duracion}{' '}
                {unidadAlquiler === 'dias' ? 'día(s)' : 'hora(s)'}):{' '}
                <strong className="text-[#0F172A]">
                  {formatCurrency(duracion * parsedGlobalRate)}
                </strong>
              </span>
            )}
            <span className="text-sm font-bold text-[#1E1B4B]">
              Total: {formatCurrency(liveTotal)}
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-[6px] border border-[#E2E8F0] text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="px-4 py-2 rounded-[6px] bg-[#4F46E5] hover:bg-[#4338CA] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors"
            >
              {editingProforma ? 'Guardar cambios' : 'Crear proforma'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
