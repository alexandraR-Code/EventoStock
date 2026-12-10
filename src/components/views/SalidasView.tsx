import React, { useMemo, useState } from 'react';
import { Search, Truck, CheckCircle2 } from 'lucide-react';
import { Proforma } from '../../types';
import {
  formatDate,
  formatDateTimeWithSeconds,
  getProformaUnifiedStatus,
} from '../../utils/formatters';
import { DataTable, TableColumn } from '../ui/DataTable';
import { ProformaStatusBadge } from '../ui/StatusBadge';

interface SalidasViewProps {
  proformas: Proforma[];
  onOpenSalida: (proforma: Proforma) => void;
  onOpenProforma: (proforma: Proforma) => void;
}

export const SalidasView: React.FC<SalidasViewProps> = ({
  proformas,
  onOpenSalida,
  onOpenProforma,
}) => {
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'pendientes' | 'despachadas'>('pendientes');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return proformas
      .filter((p) => {
        if (tab === 'pendientes') return !p.retirado && !p.cumplida;
        return p.retirado;
      })
      .filter(
        (p) =>
          !q ||
          p.numero.toLowerCase().includes(q) ||
          p.clienteNombre.toLowerCase().includes(q)
      );
  }, [proformas, tab, search]);

  const pendingCount = proformas.filter((p) => !p.retirado && !p.cumplida).length;
  const dispatchedCount = proformas.filter((p) => p.retirado).length;

  const columns: TableColumn<Proforma>[] = [
    {
      key: 'numero',
      header: 'Proforma',
      render: (row) => (
        <span className="font-semibold text-[#1E1B4B] tabular-nums">
          {row.numero}
        </span>
      ),
    },
    {
      key: 'cliente',
      header: 'Cliente',
      render: (row) => (
        <div>
          <span className="font-medium text-[#0F172A] block">
            {row.clienteNombre}
          </span>
          <span className="text-[11px] text-[#64748B]">
            Evento: {formatDate(row.fechaEvento)}
          </span>
        </div>
      ),
    },
    {
      key: 'items',
      header: 'Resumen de ítems',
      render: (row) => {
        const totalUnits = row.items.reduce(
          (s, it) => s + it.cantidadSolicitada,
          0
        );
        return (
          <span className="text-xs text-[#64748B] tabular-nums">
            {row.items.length} líneas ({totalUnits} uds solicitadas)
          </span>
        );
      },
    },
    {
      key: 'estado',
      header: 'Estado',
      render: (row) => (
        <ProformaStatusBadge status={getProformaUnifiedStatus(row)} />
      ),
    },
    {
      key: 'detalleSalida',
      header: tab === 'pendientes' ? 'Acción' : 'Despacho registrado',
      align: 'right',
      render: (row) =>
        !row.retirado ? (
          <button
            type="button"
            onClick={() => onOpenSalida(row)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Registrar salida</span>
          </button>
        ) : (
          <div className="text-right text-xs">
            <span className="inline-flex items-center gap-1 text-[#15803D] font-medium tabular-nums">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {row.fechaSalida ? formatDateTimeWithSeconds(row.fechaSalida) : 'Despachado'}
            </span>
            {row.notasSalida && (
              <span className="block text-[11px] text-[#64748B] truncate max-w-[220px] ml-auto">
                {row.notasSalida}
              </span>
            )}
          </div>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="card-lift bg-white border border-[#E2E8F0] rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-[6px] self-start">
          <button
            type="button"
            onClick={() => setTab('pendientes')}
            className={`px-3 py-1.5 rounded-[5px] text-xs font-medium transition-colors tabular-nums ${
              tab === 'pendientes'
                ? 'bg-white text-[#1E1B4B] shadow-xs font-semibold'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Pendientes de retiro ({pendingCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('despachadas')}
            className={`px-3 py-1.5 rounded-[5px] text-xs font-medium transition-colors tabular-nums ${
              tab === 'despachadas'
                ? 'bg-white text-[#1E1B4B] shadow-xs font-semibold'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Ya retiradas ({dispatchedCount})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar proforma o cliente..."
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        keyExtractor={(row) => row.id}
        onRowClick={onOpenProforma}
        rowLabel={(row) => `Ver proforma ${row.numero}`}
        emptyTitle="Sin salidas en esta vista"
        emptyDescription="Las proformas pendientes o despachadas aparecerán aquí."
      />
    </div>
  );
};
