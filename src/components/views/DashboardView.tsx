import React, { useMemo } from 'react';
import {
  Boxes,
  CheckCircle2,
  Clock,
  FileText,
  Wallet,
  ArrowRight,
} from 'lucide-react';
import { InventoryItem, MovementRecord, NavSection, Proforma } from '../../types';
import {
  calculateProformaBalance,
  calculateProformaTotal,
  formatCurrency,
  formatDate,
  getAvailableStock,
  getProformaUnifiedStatus,
} from '../../utils/formatters';
import { getClickableRowProps } from '../../utils/rowClick';
import { KpiCard } from '../ui/KpiCard';
import { InteractiveCharts } from '../charts/InteractiveCharts';
import { ProformaStatusBadge } from '../ui/StatusBadge';

interface DashboardViewProps {
  inventory: InventoryItem[];
  proformas: Proforma[];
  movements: MovementRecord[];
  onNavigate: (section: NavSection) => void;
  onOpenPrint: (proforma: Proforma) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  inventory,
  proformas,
  movements,
  onNavigate,
  onOpenPrint,
}) => {
  const kpis = useMemo(() => {
    const totalItems = inventory.length;
    const totalUnits = inventory.reduce((s, i) => s + i.stockTotal, 0);
    const availableUnits = inventory.reduce((s, i) => s + getAvailableStock(i), 0);
    const committedUnits = inventory.reduce((s, i) => s + i.stockComprometido, 0);
    const activeProformas = proformas.filter((p) => !p.cumplida).length;
    const pendingBalance = proformas.reduce(
      (s, p) => s + calculateProformaBalance(p),
      0
    );
    return {
      totalItems,
      totalUnits,
      availableUnits,
      committedUnits,
      activeProformas,
      pendingBalance,
    };
  }, [inventory, proformas]);

  const activeProformasList = useMemo(
    () => proformas.filter((p) => !p.cumplida).slice(0, 5),
    [proformas]
  );

  return (
    <div className="space-y-5">
      {/* 5 KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <KpiCard
          title="Total de ítems"
          value={kpis.totalItems}
          subtitle={`${kpis.totalUnits} unidades físicas`}
          icon={<Boxes className="w-4 h-4" />}
          accentColor="navy"
        />
        <KpiCard
          title="Unidades disponibles"
          value={kpis.availableUnits}
          subtitle="Listas para reservar"
          icon={<CheckCircle2 className="w-4 h-4" />}
          accentColor="green"
        />
        <KpiCard
          title="Unidades comprometidas"
          value={kpis.committedUnits}
          subtitle="En proformas activas"
          icon={<Clock className="w-4 h-4" />}
          accentColor="amber"
        />
        <KpiCard
          title="Proformas activas"
          value={kpis.activeProformas}
          subtitle={`De ${proformas.length} registradas`}
          icon={<FileText className="w-4 h-4" />}
          accentColor="indigo"
        />
        <KpiCard
          title="Saldo por cobrar"
          value={formatCurrency(kpis.pendingBalance)}
          subtitle="Pendiente de pago"
          icon={<Wallet className="w-4 h-4" />}
          accentColor="amber"
        />
      </div>

      {/* 3 Gráficas interactivas */}
      <InteractiveCharts
        inventory={inventory}
        proformas={proformas}
        movements={movements}
      />

      {/* Resumen operativo de proformas activas */}
      <div className="card-surface bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#1E1B4B]">
              Proformas activas en seguimiento
            </h2>
            <p className="text-xs text-[#64748B]">
              Próximos retiros, entregas en curso y saldos por cobrar
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('proformas')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline whitespace-nowrap"
          >
            <span>Ver todas</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
                <th className="px-4 py-2.5 font-semibold">Número</th>
                <th className="px-4 py-2.5 font-semibold">Cliente</th>
                <th className="px-4 py-2.5 font-semibold">Fecha evento</th>
                <th className="px-4 py-2.5 font-semibold text-right">Total</th>
                <th className="px-4 py-2.5 font-semibold text-right">Saldo</th>
                <th className="px-4 py-2.5 font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {activeProformasList.map((p) => (
                <tr
                  key={p.id}
                  className="cursor-pointer transition-colors hover:bg-[#C7D2FE] focus-visible:outline-none focus-visible:bg-[#C7D2FE]"
                  {...getClickableRowProps(() => onOpenPrint(p), `Ver proforma ${p.numero}`)}
                >
                  <td className="px-4 py-2.5 font-semibold text-[#4F46E5] tabular-nums">
                    <button
                      type="button"
                      onClick={() => onOpenPrint(p)}
                      className="hover:underline"
                    >
                      {p.numero}
                    </button>
                  </td>
                  <td className="px-4 py-2.5 font-medium text-[#0F172A]">
                    {p.clienteNombre}
                  </td>
                  <td className="px-4 py-2.5 text-[#64748B] tabular-nums">
                    {formatDate(p.fechaEvento)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                    {formatCurrency(calculateProformaTotal(p))}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-[#B45309] tabular-nums">
                    {formatCurrency(calculateProformaBalance(p))}
                  </td>
                  <td className="px-4 py-2.5">
                    <ProformaStatusBadge status={getProformaUnifiedStatus(p)} />
                  </td>
                </tr>
              ))}
              {activeProformasList.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-[#64748B]">
                    No hay proformas activas en este momento.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
