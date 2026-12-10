import React, { useMemo, useState } from 'react';
import {
  ClipboardCheck,
  Download,
  Eye,
  Printer,
  Search,
  AlertTriangle,
  CheckCircle2,
  PackageCheck,
} from 'lucide-react';
import { Proforma, ReceptionRecord } from '../../types';
import {
  downloadCSV,
  downloadJSON,
  formatDateTimeWithSeconds,
} from '../../utils/formatters';
import { DataTable, TableColumn } from '../ui/DataTable';
import { KpiCard } from '../ui/KpiCard';
import { Modal } from '../ui/Modal';
import { ReceptionItemStatusBadge } from '../ui/StatusBadge';

interface RecepcionesViewProps {
  proformas: Proforma[];
  receptions: ReceptionRecord[];
  onOpenRecepcion: (proforma: Proforma) => void;
  onNotifyExport: (message: string) => void;
}

export const RecepcionesView: React.FC<RecepcionesViewProps> = ({
  proformas,
  receptions,
  onOpenRecepcion,
  onNotifyExport,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todas' | 'Completa' | 'Con novedades'>('Todas');
  const [detailReception, setDetailReception] = useState<ReceptionRecord | null>(null);

  const pendingReturns = useMemo(
    () => proformas.filter((p) => p.retirado && !p.cumplida),
    [proformas]
  );

  const filteredReceptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return receptions.filter((r) => {
      const matchesStatus =
        statusFilter === 'Todas' || r.estadoGeneral === statusFilter;
      const matchesQuery =
        !q ||
        r.proformaNumero.toLowerCase().includes(q) ||
        r.clienteNombre.toLowerCase().includes(q) ||
        r.usuario.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [receptions, search, statusFilter]);

  const stats = useMemo(() => {
    const total = receptions.length;
    const completas = receptions.filter((r) => r.estadoGeneral === 'Completa').length;
    const conNovedades = receptions.filter((r) => r.estadoGeneral === 'Con novedades').length;
    return {
      total,
      completas,
      conNovedades,
      pendientes: pendingReturns.length,
    };
  }, [receptions, pendingReturns]);

  const handleExportOneCSV = (r: ReceptionRecord) => {
    downloadCSV(
      `recepcion_${r.proformaNumero}.csv`,
      ['Proforma', 'Cliente', 'Fecha', 'Código', 'Artículo', 'Entregado', 'Recibido', 'Estado', 'Nota'],
      r.items.map((it) => [
        r.proformaNumero,
        r.clienteNombre,
        formatDateTimeWithSeconds(r.fechaRecepcion),
        it.codigo,
        it.nombre,
        it.cantidadEntregada,
        it.cantidadRecibida,
        it.estado,
        it.nota || '',
      ])
    );
    onNotifyExport(`Recepción ${r.proformaNumero} exportada en CSV.`);
  };

  const handleExportAllCSV = () => {
    const rows: (string | number)[][] = [];
    filteredReceptions.forEach((r) => {
      r.items.forEach((it) => {
        rows.push([
          r.proformaNumero,
          r.clienteNombre,
          formatDateTimeWithSeconds(r.fechaRecepcion),
          r.usuario,
          r.estadoGeneral,
          it.codigo,
          it.nombre,
          it.cantidadEntregada,
          it.cantidadRecibida,
          it.estado,
        ]);
      });
    });
    downloadCSV(
      'historial_recepciones.csv',
      ['Proforma', 'Cliente', 'Fecha Recepción', 'Usuario', 'Resultado', 'Código', 'Artículo', 'Entregado', 'Recibido', 'Estado Ítem'],
      rows
    );
    onNotifyExport('Historial de recepciones exportado en CSV.');
  };

  const handleExportAllJSON = () => {
    downloadJSON('historial_recepciones.json', filteredReceptions);
    onNotifyExport('Historial de recepciones exportado en JSON.');
  };

  const handlePrintDetail = (r: ReceptionRecord) => {
    setDetailReception(r);
    setTimeout(() => window.print(), 120);
  };

  const columns: TableColumn<ReceptionRecord>[] = [
    {
      key: 'proforma',
      header: 'Proforma',
      render: (row) => (
        <span className="font-semibold text-[#1E1B4B] tabular-nums">
          {row.proformaNumero}
        </span>
      ),
    },
    {
      key: 'cliente',
      header: 'Cliente',
      render: (row) => (
        <span className="font-medium text-[#0F172A]">{row.clienteNombre}</span>
      ),
    },
    {
      key: 'fecha',
      header: 'Fecha recepción',
      render: (row) => (
        <span className="text-xs text-[#64748B] tabular-nums">
          {formatDateTimeWithSeconds(row.fechaRecepcion)}
        </span>
      ),
    },
    {
      key: 'usuario',
      header: 'Recibido por',
      render: (row) => <span className="text-xs text-[#0F172A]">{row.usuario}</span>,
    },
    {
      key: 'estado',
      header: 'Resultado',
      render: (row) => (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-xs font-medium ${
            row.estadoGeneral === 'Completa'
              ? 'bg-[#DCFCE7] text-[#15803D]'
              : 'bg-[#FEF3C7] text-[#B45309]'
          }`}
        >
          {row.estadoGeneral === 'Completa' ? (
            <CheckCircle2 className="w-3.5 h-3.5" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5" />
          )}
          <span>{row.estadoGeneral}</span>
        </span>
      ),
    },
    {
      key: 'acciones',
      header: 'Detalle / Exportar',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => setDetailReception(row)}
            title="Ver detalle"
            aria-label={`Ver detalle ${row.proformaNumero}`}
            className="p-1.5 rounded-[6px] text-[#4F46E5] hover:bg-[#EEF2FF]"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleExportOneCSV(row)}
            title="Exportar CSV"
            aria-label={`Exportar ${row.proformaNumero}`}
            className="p-1.5 rounded-[6px] text-[#15803D] hover:bg-[#DCFCE7]"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handlePrintDetail(row)}
            title="Imprimir recepción"
            aria-label={`Imprimir ${row.proformaNumero}`}
            className="p-1.5 rounded-[6px] text-[#0F172A] hover:bg-[#F1F5F9]"
          >
            <Printer className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 no-print">
        <KpiCard
          title="Pendientes de recibir"
          value={stats.pendientes}
          subtitle="Proformas en campo"
          icon={<PackageCheck className="w-4 h-4" />}
          accentColor="indigo"
        />
        <KpiCard
          title="Recepciones registradas"
          value={stats.total}
          subtitle="Historial acumulado"
          icon={<ClipboardCheck className="w-4 h-4" />}
          accentColor="navy"
        />
        <KpiCard
          title="Recepciones completas"
          value={stats.completas}
          subtitle="Sin faltantes ni daños"
          icon={<CheckCircle2 className="w-4 h-4" />}
          accentColor="green"
        />
        <KpiCard
          title="Con novedades"
          value={stats.conNovedades}
          subtitle="Faltantes o pérdidas"
          icon={<AlertTriangle className="w-4 h-4" />}
          accentColor="amber"
        />
      </div>

      {/* Pendientes por recibir */}
      {pendingReturns.length > 0 && (
        <div className="card-lift bg-white border border-[#E2E8F0] rounded-lg p-4 no-print">
          <h2 className="text-sm font-semibold text-[#1E1B4B] mb-2.5">
            Equipos pendientes de recepción ({pendingReturns.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {pendingReturns.map((p) => (
              <div
                key={p.id}
                className="card-lift border border-[#C7D2FE] rounded-[6px] p-3 bg-[#F8FAFC] hover:bg-white flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#1E1B4B] tabular-nums">
                    {p.numero}
                  </p>
                  <p className="text-xs text-[#0F172A] truncate">{p.clienteNombre}</p>
                  <p className="text-[11px] text-[#64748B] tabular-nums">
                    {p.items.length} artículos por verificar
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenRecepcion(p)}
                  className="px-3 py-1.5 rounded-[6px] bg-[#1E1B4B] hover:bg-[#312E81] text-white text-xs font-semibold shrink-0"
                >
                  Recibir
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filtros de historial */}
      <div className="card-lift bg-white border border-[#E2E8F0] rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar proforma, cliente o usuario..."
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'Todas' | 'Completa' | 'Con novedades')
            }
            className="px-3 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
          >
            <option value="Todas">Todos los resultados</option>
            <option value="Completa">Completa</option>
            <option value="Con novedades">Con novedades</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportAllCSV}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#C7D2FE] hover:bg-[#F8FAFC] text-xs font-medium text-[#0F172A]"
          >
            <Download className="w-3.5 h-3.5 text-[#4F46E5]" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportAllJSON}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#C7D2FE] hover:bg-[#F8FAFC] text-xs font-medium text-[#0F172A]"
          >
            <Download className="w-3.5 h-3.5 text-[#4F46E5]" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      <div className="no-print">
        <DataTable
          columns={columns}
          data={filteredReceptions}
          keyExtractor={(row) => row.id}
          onRowClick={setDetailReception}
          rowLabel={(row) => `Ver recepción de ${row.proformaNumero}`}
          emptyTitle="Sin recepciones registradas"
          emptyDescription="Cuando completes la recepción de una proforma retirada aparecerá aquí."
        />
      </div>

      {/* Modal de detalle de recepción */}
      <Modal
        isOpen={Boolean(detailReception)}
        onClose={() => setDetailReception(null)}
        title={
          detailReception
            ? `Detalle de recepción · ${detailReception.proformaNumero}`
            : 'Detalle de recepción'
        }
        subtitle={
          detailReception
            ? `${detailReception.clienteNombre} · ${formatDateTimeWithSeconds(detailReception.fechaRecepcion)}`
            : ''
        }
        size="lg"
      >
        {detailReception && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs bg-[#F8FAFC] p-3 rounded-[6px] border border-[#E2E8F0]">
              <div>
                <span className="text-[#64748B]">Recibido por: </span>
                <strong className="text-[#0F172A]">{detailReception.usuario}</strong>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleExportOneCSV(detailReception)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border border-[#C7D2FE] bg-white text-xs font-medium hover:bg-[#F8FAFC]"
                >
                  <Download className="w-3.5 h-3.5 text-[#4F46E5]" />
                  <span>CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#1E1B4B] text-white text-xs font-semibold hover:bg-[#312E81]"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Imprimir</span>
                </button>
              </div>
            </div>

            <div className="border border-[#E2E8F0] rounded-[6px] overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#1E1B4B] text-white">
                    <th className="px-3 py-2 text-left font-semibold">Código</th>
                    <th className="px-3 py-2 text-left font-semibold">Artículo</th>
                    <th className="px-3 py-2 text-right font-semibold">Entregado</th>
                    <th className="px-3 py-2 text-right font-semibold">Recibido</th>
                    <th className="px-3 py-2 text-left font-semibold">Estado</th>
                    <th className="px-3 py-2 text-left font-semibold">Nota</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {detailReception.items.map((it) => (
                    <tr key={it.itemId} className="transition-colors hover:bg-[#C7D2FE]">
                      <td className="px-3 py-2 font-mono text-[11px] text-[#64748B]">
                        {it.codigo}
                      </td>
                      <td className="px-3 py-2 font-medium">{it.nombre}</td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {it.cantidadEntregada}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold tabular-nums">
                        {it.cantidadRecibida}
                      </td>
                      <td className="px-3 py-2">
                        <ReceptionItemStatusBadge status={it.estado} />
                      </td>
                      <td className="px-3 py-2 text-[#64748B]">
                        {it.nota || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {detailReception.notasGenerales && (
              <div className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px] p-3">
                <span className="font-semibold text-[#1E1B4B] block mb-0.5">
                  Notas generales:
                </span>
                <p className="text-[#64748B]">{detailReception.notasGenerales}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
