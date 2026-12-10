import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Search } from 'lucide-react';
import { MovementRecord, MovementType } from '../../types';
import { formatDateTimeWithSeconds } from '../../utils/formatters';
import { DataTable, TableColumn } from '../ui/DataTable';
import { Modal } from '../ui/Modal';

interface MovimientosViewProps {
  movements: MovementRecord[];
}

export const MovimientosView: React.FC<MovimientosViewProps> = ({
  movements,
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'todos' | MovementType>('todos');
  const [detailMovement, setDetailMovement] = useState<MovementRecord | null>(null);

  const orderedAndFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...movements]
      .sort(
        (a, b) =>
          new Date(b.fechaHora).getTime() - new Date(a.fechaHora).getTime()
      )
      .filter((m) => {
        const matchesType = typeFilter === 'todos' || m.tipo === typeFilter;
        const matchesQuery =
          !q ||
          m.itemNombre.toLowerCase().includes(q) ||
          m.itemCodigo.toLowerCase().includes(q) ||
          m.motivo.toLowerCase().includes(q) ||
          m.nota.toLowerCase().includes(q) ||
          m.usuario.toLowerCase().includes(q);
        return matchesType && matchesQuery;
      });
  }, [movements, search, typeFilter]);

  const columns: TableColumn<MovementRecord>[] = [
    {
      key: 'fechaHora',
      header: 'Fecha y hora',
      render: (row) => (
        <span className="font-mono text-xs text-[#0F172A] tabular-nums whitespace-nowrap">
          {formatDateTimeWithSeconds(row.fechaHora)}
        </span>
      ),
    },
    {
      key: 'tipo',
      header: 'Tipo',
      render: (row) =>
        row.tipo === 'entrada' ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#DCFCE7] text-[#15803D] text-xs font-medium">
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>Entrada</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#FEF3C7] text-[#B45309] text-xs font-medium">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Salida</span>
          </span>
        ),
    },
    {
      key: 'item',
      header: 'Ítem',
      render: (row) => (
        <div>
          <span className="font-medium text-[#0F172A] block">
            {row.itemNombre}
          </span>
          <span className="text-[11px] font-mono text-[#64748B]">
            {row.itemCodigo}
          </span>
        </div>
      ),
    },
    {
      key: 'cantidad',
      header: 'Cantidad',
      align: 'right',
      render: (row) => (
        <span className="font-semibold tabular-nums">{row.cantidad}</span>
      ),
    },
    {
      key: 'motivo',
      header: 'Motivo',
      render: (row) => (
        <span className="font-medium text-[#1E1B4B] text-xs">{row.motivo}</span>
      ),
    },
    {
      key: 'nota',
      header: 'Nota',
      render: (row) => (
        <span className="text-xs text-[#64748B]">{row.nota || '—'}</span>
      ),
    },
    {
      key: 'usuario',
      header: 'Usuario',
      render: (row) => (
        <span className="text-xs text-[#0F172A] whitespace-nowrap">
          {row.usuario}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="card-lift bg-white border border-[#E2E8F0] rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-[6px] self-start">
          <button
            type="button"
            onClick={() => setTypeFilter('todos')}
            className={`px-3 py-1.5 rounded-[5px] text-xs font-medium transition-colors ${
              typeFilter === 'todos'
                ? 'bg-white text-[#1E1B4B] shadow-xs font-semibold'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Todos
          </button>
          <button
            type="button"
            onClick={() => setTypeFilter('entrada')}
            className={`px-3 py-1.5 rounded-[5px] text-xs font-medium transition-colors ${
              typeFilter === 'entrada'
                ? 'bg-white text-[#15803D] shadow-xs font-semibold'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Entradas
          </button>
          <button
            type="button"
            onClick={() => setTypeFilter('salida')}
            className={`px-3 py-1.5 rounded-[5px] text-xs font-medium transition-colors ${
              typeFilter === 'salida'
                ? 'bg-white text-[#B45309] shadow-xs font-semibold'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Salidas
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar ítem, motivo, nota o usuario..."
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={orderedAndFiltered}
        keyExtractor={(row) => row.id}
        onRowClick={setDetailMovement}
        rowLabel={(row) => `Ver movimiento de ${row.itemNombre}`}
        emptyTitle="Sin movimientos registrados"
        emptyDescription="Cada despacho, recepción o ajuste de inventario quedará auditado aquí con hora exacta."
      />

      {/* Modal de detalle del movimiento */}
      <Modal
        isOpen={Boolean(detailMovement)}
        onClose={() => setDetailMovement(null)}
        title={
          detailMovement
            ? `Movimiento de ${detailMovement.tipo === 'entrada' ? 'entrada' : 'salida'}`
            : 'Detalle del movimiento'
        }
        subtitle={detailMovement ? formatDateTimeWithSeconds(detailMovement.fechaHora) : ''}
        size="md"
      >
        {detailMovement && (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-[#64748B]">Fecha y hora</dt>
                <dd className="font-mono text-[#0F172A] tabular-nums">
                  {formatDateTimeWithSeconds(detailMovement.fechaHora)}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Tipo</dt>
                <dd
                  className={`font-semibold ${
                    detailMovement.tipo === 'entrada' ? 'text-[#15803D]' : 'text-[#B45309]'
                  }`}
                >
                  {detailMovement.tipo === 'entrada' ? 'Entrada' : 'Salida'}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Ítem</dt>
                <dd className="font-medium text-[#0F172A]">{detailMovement.itemNombre}</dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Código</dt>
                <dd className="font-mono text-[#1E1B4B]">{detailMovement.itemCodigo}</dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Cantidad</dt>
                <dd className="font-semibold text-[#0F172A] tabular-nums">
                  {detailMovement.cantidad}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Usuario</dt>
                <dd className="text-[#0F172A]">{detailMovement.usuario}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#64748B]">Motivo</dt>
                <dd className="font-medium text-[#1E1B4B]">{detailMovement.motivo}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#64748B]">Nota</dt>
                <dd className="text-[#0F172A]">{detailMovement.nota || '—'}</dd>
              </div>
            </dl>

            <div className="flex justify-end pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setDetailMovement(null)}
                className="px-3.5 py-2 rounded-[6px] border border-[#C7D2FE] text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
