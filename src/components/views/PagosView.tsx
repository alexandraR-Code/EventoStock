import React, { useMemo, useState } from 'react';
import { CreditCard, Search, Wallet, CheckCircle2, Clock } from 'lucide-react';
import { Proforma } from '../../types';
import {
  calculateProformaBalance,
  calculateProformaTotal,
  formatCurrency,
  getProformaUnifiedStatus,
} from '../../utils/formatters';
import { DataTable, TableColumn } from '../ui/DataTable';
import { KpiCard } from '../ui/KpiCard';
import { ProformaStatusBadge } from '../ui/StatusBadge';

interface PagosViewProps {
  proformas: Proforma[];
  onOpenPago: (proforma: Proforma) => void;
  onOpenProforma: (proforma: Proforma) => void;
}

export const PagosView: React.FC<PagosViewProps> = ({
  proformas,
  onOpenPago,
  onOpenProforma,
}) => {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'todos' | 'pendientes' | 'pagados'>('todos');

  const summary = useMemo(() => {
    const totalFacturado = proformas.reduce(
      (s, p) => s + calculateProformaTotal(p),
      0
    );
    const totalCobrado = proformas.reduce((s, p) => s + p.pagado, 0);
    const totalPorCobrar = proformas.reduce(
      (s, p) => s + calculateProformaBalance(p),
      0
    );
    return { totalFacturado, totalCobrado, totalPorCobrar };
  }, [proformas]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return proformas.filter((p) => {
      const saldo = calculateProformaBalance(p);
      const matchesFilter =
        filterMode === 'todos' ||
        (filterMode === 'pendientes' && saldo > 0) ||
        (filterMode === 'pagados' && saldo <= 0);
      const matchesQuery =
        !q ||
        p.numero.toLowerCase().includes(q) ||
        p.clienteNombre.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [proformas, search, filterMode]);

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
          <span className="text-[11px] text-[#64748B] tabular-nums">
            {row.pagos.length} abono(s) registrado(s)
          </span>
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      render: (row) => (
        <span className="font-semibold tabular-nums">
          {formatCurrency(calculateProformaTotal(row))}
        </span>
      ),
    },
    {
      key: 'pagado',
      header: 'Pagado',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-[#15803D] tabular-nums">
          {formatCurrency(row.pagado)}
        </span>
      ),
    },
    {
      key: 'saldo',
      header: 'Saldo',
      align: 'right',
      render: (row) => {
        const saldo = calculateProformaBalance(row);
        return (
          <span
            className={`font-bold tabular-nums ${
              saldo > 0 ? 'text-[#B45309]' : 'text-[#15803D]'
            }`}
          >
            {formatCurrency(saldo)}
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
      key: 'accion',
      header: 'Acción',
      align: 'right',
      render: (row) => {
        const saldo = calculateProformaBalance(row);
        return (
          <button
            type="button"
            disabled={saldo <= 0}
            onClick={() => onOpenPago(row)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#4F46E5] hover:bg-[#4338CA] disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Registrar pago</span>
          </button>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <KpiCard
          title="Total facturado"
          value={formatCurrency(summary.totalFacturado)}
          subtitle="Suma de proformas"
          icon={<Wallet className="w-4 h-4" />}
          accentColor="navy"
        />
        <KpiCard
          title="Total recaudado"
          value={formatCurrency(summary.totalCobrado)}
          subtitle="Pagos confirmados"
          icon={<CheckCircle2 className="w-4 h-4" />}
          accentColor="green"
        />
        <KpiCard
          title="Saldo por cobrar"
          value={formatCurrency(summary.totalPorCobrar)}
          subtitle="Pendiente de cobro"
          icon={<Clock className="w-4 h-4" />}
          accentColor="amber"
        />
      </div>

      <div className="card-lift bg-white border border-[#E2E8F0] rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-[6px] self-start">
          <button
            type="button"
            onClick={() => setFilterMode('todos')}
            className={`px-3 py-1.5 rounded-[5px] text-xs font-medium transition-colors ${
              filterMode === 'todos'
                ? 'bg-white text-[#1E1B4B] shadow-xs font-semibold'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Todas
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('pendientes')}
            className={`px-3 py-1.5 rounded-[5px] text-xs font-medium transition-colors ${
              filterMode === 'pendientes'
                ? 'bg-white text-[#1E1B4B] shadow-xs font-semibold'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Con saldo pendiente
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('pagados')}
            className={`px-3 py-1.5 rounded-[5px] text-xs font-medium transition-colors ${
              filterMode === 'pagados'
                ? 'bg-white text-[#1E1B4B] shadow-xs font-semibold'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Pagadas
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
        emptyTitle="Sin registros de pago"
        emptyDescription="No hay proformas que coincidan con el filtro seleccionado."
      />
    </div>
  );
};
