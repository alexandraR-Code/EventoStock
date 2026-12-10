import React, { useMemo, useState } from 'react';
import {
  ClipboardCheck,
  CreditCard,
  Pencil,
  Plus,
  Printer,
  Search,
  Truck,
} from 'lucide-react';
import { Proforma, ProformaUnifiedStatus } from '../../types';
import {
  calculateProformaBalance,
  calculateProformaTotal,
  formatCurrency,
  formatDate,
  getProformaUnifiedStatus,
} from '../../utils/formatters';
import { DataTable, TableColumn } from '../ui/DataTable';
import { ProformaStatusBadge } from '../ui/StatusBadge';

interface ProformasViewProps {
  proformas: Proforma[];
  onNewProforma: () => void;
  onEditProforma: (proforma: Proforma) => void;
  onPrintProforma: (proforma: Proforma) => void;
  onOpenSalida: (proforma: Proforma) => void;
  onOpenPago: (proforma: Proforma) => void;
  onOpenRecepcion: (proforma: Proforma) => void;
}

const ALL_STATUSES: ProformaUnifiedStatus[] = [
  'Pendiente de retiro y pago',
  'Pendiente de retiro, pagado',
  'Retirado, pendiente de pago',
  'Retirado y pagado',
  'Cumplida',
];

export const ProformasView: React.FC<ProformasViewProps> = ({
  proformas,
  onNewProforma,
  onEditProforma,
  onPrintProforma,
  onOpenSalida,
  onOpenPago,
  onOpenRecepcion,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Todos');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return proformas.filter((p) => {
      const unified = getProformaUnifiedStatus(p);
      const matchesStatus = statusFilter === 'Todos' || unified === statusFilter;
      const matchesQuery =
        !q ||
        p.numero.toLowerCase().includes(q) ||
        p.clienteNombre.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [proformas, search, statusFilter]);

  const columns: TableColumn<Proforma>[] = [
    {
      key: 'numero',
      header: 'Número',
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
            {row.items.length} ítems · {row.duracion}{' '}
            {row.unidadAlquiler === 'dias' ? 'día(s)' : 'hora(s)'}
          </span>
        </div>
      ),
    },
    {
      key: 'fecha',
      header: 'Fecha evento',
      render: (row) => (
        <span className="text-[#64748B] tabular-nums">
          {formatDate(row.fechaEvento)}
        </span>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-[#0F172A] tabular-nums">
          {formatCurrency(calculateProformaTotal(row))}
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
            className={`font-semibold tabular-nums ${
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
      key: 'acciones',
      header: 'Acciones',
      align: 'left',
      render: (row) => {
        const saldo = calculateProformaBalance(row);
        // Siempre se muestran los 5 iconos en la misma posición para que la
        // columna se vea uniforme; los que no aplican quedan deshabilitados.
        // La impresora va primero, fija en el extremo izquierdo.
        const actions = [
          {
            key: 'imprimir',
            label: 'Imprimir proforma',
            disabledReason: '',
            enabled: true,
            onClick: () => onPrintProforma(row),
            icon: <Printer className="w-3.5 h-3.5" />,
            color: 'text-[#4F46E5] hover:bg-[#EEF2FF]',
          },
          {
            key: 'recepcion',
            label: 'Registrar recepción',
            disabledReason: row.cumplida
              ? 'La proforma ya fue cumplida'
              : 'Aún no se ha registrado la salida',
            enabled: row.retirado && !row.cumplida,
            onClick: () => onOpenRecepcion(row),
            icon: <ClipboardCheck className="w-3.5 h-3.5" />,
            color: 'text-[#0284C7] hover:bg-[#E0F2FE]',
          },
          {
            key: 'pago',
            label: 'Registrar pago',
            disabledReason: 'La proforma no tiene saldo pendiente',
            enabled: saldo > 0,
            onClick: () => onOpenPago(row),
            icon: <CreditCard className="w-3.5 h-3.5" />,
            color: 'text-[#15803D] hover:bg-[#DCFCE7]',
          },
          {
            key: 'salida',
            label: 'Registrar salida',
            disabledReason: row.cumplida
              ? 'La proforma ya fue cumplida'
              : 'La salida ya fue registrada',
            enabled: !row.retirado && !row.cumplida,
            onClick: () => onOpenSalida(row),
            icon: <Truck className="w-3.5 h-3.5" />,
            color: 'text-[#B45309] hover:bg-[#FEF3C7]',
          },
          {
            key: 'editar',
            label: 'Editar proforma',
            disabledReason: 'Una proforma cumplida no se puede editar',
            enabled: !row.cumplida,
            onClick: () => onEditProforma(row),
            icon: <Pencil className="w-3.5 h-3.5" />,
            color: 'text-[#0F172A] hover:bg-[#F1F5F9]',
          },
        ];

        return (
          <div className="inline-flex items-center gap-1">
            {actions.map((a) => (
              <button
                key={a.key}
                type="button"
                onClick={a.onClick}
                disabled={!a.enabled}
                title={a.enabled ? a.label : `${a.label}: ${a.disabledReason}`}
                aria-label={`${a.label} ${row.numero}`}
                className={`inline-flex items-center justify-center w-7 h-7 rounded-[6px] transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent ${a.color}`}
              >
                {a.icon}
              </button>
            ))}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <div className="card-lift bg-white border border-[#E2E8F0] rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por número o cliente..."
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
          >
            <option value="Todos">Todos los estados</option>
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onNewProforma}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva proforma</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        keyExtractor={(row) => row.id}
        onRowClick={onPrintProforma}
        rowLabel={(row) => `Ver proforma ${row.numero}`}
        emptyTitle="Sin proformas coincidentes"
        emptyDescription="Cambia el filtro de estado o crea una nueva proforma."
      />
    </div>
  );
};
