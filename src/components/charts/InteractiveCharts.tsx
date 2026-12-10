import React, { useMemo, useState } from 'react';
import { InventoryItem, MovementRecord, Proforma } from '../../types';
import { getAvailableStock } from '../../utils/formatters';

interface InteractiveChartsProps {
  inventory: InventoryItem[];
  proformas: Proforma[];
  movements: MovementRecord[];
}

export const InteractiveCharts: React.FC<InteractiveChartsProps> = ({
  inventory,
  proformas,
  movements,
}) => {
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const [hoveredDonutSlice, setHoveredDonutSlice] = useState<'comprometido' | 'disponible' | null>(null);
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);

  // 1. Top de ítems más alquilados
  const topRentedItems = useMemo(() => {
    const totalsMap = new Map<string, { nombre: string; codigo: string; cantidad: number; proformasCount: number }>();
    proformas.forEach((p) => {
      p.items.forEach((it) => {
        const prev = totalsMap.get(it.itemId) || {
          nombre: it.nombre,
          codigo: it.codigo,
          cantidad: 0,
          proformasCount: 0,
        };
        totalsMap.set(it.itemId, {
          ...prev,
          cantidad: prev.cantidad + it.cantidadSolicitada,
          proformasCount: prev.proformasCount + 1,
        });
      });
    });

    return Array.from(totalsMap.values())
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 6);
  }, [proformas]);

  const maxBarValue = Math.max(1, ...topRentedItems.map((i) => i.cantidad));

  // 2. Ocupado contra disponible
  const stockSummary = useMemo(() => {
    const total = inventory.reduce((s, i) => s + i.stockTotal, 0);
    const comprometido = inventory.reduce((s, i) => s + i.stockComprometido, 0);
    const disponible = inventory.reduce((s, i) => s + getAvailableStock(i), 0);
    const pctOcupado = total > 0 ? Math.round((comprometido / total) * 100) : 0;
    const pctDisponible = total > 0 ? 100 - pctOcupado : 0;
    return { total, comprometido, disponible, pctOcupado, pctDisponible };
  }, [inventory]);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const occupiedDash =
    stockSummary.total > 0
      ? (stockSummary.comprometido / stockSummary.total) * circumference
      : 0;
  const availableDash = circumference - occupiedDash;

  // 3. Tendencia de movimientos por mes (últimos 6 meses incluyendo datos reales actuales)
  const monthlyTrend = useMemo(() => {
    const baseMonths = [
      { key: '2026-07', label: 'Jul', entradas: 42, salidas: 48 },
      { key: '2026-08', label: 'Ago', entradas: 65, salidas: 71 },
      { key: '2026-09', label: 'Sep', entradas: 58, salidas: 64 },
      { key: '2026-10', label: 'Oct', entradas: 88, salidas: 95 },
      { key: '2026-11', label: 'Nov', entradas: 0, salidas: 0 },
      { key: '2026-12', label: 'Dic', entradas: 0, salidas: 0 },
    ];

    movements.forEach((m) => {
      const ym = m.fechaHora.slice(0, 7);
      const bucket = baseMonths.find((b) => b.key === ym);
      if (bucket) {
        if (m.tipo === 'entrada') bucket.entradas += m.cantidad;
        else bucket.salidas += m.cantidad;
      }
    });

    return baseMonths;
  }, [movements]);

  const maxLineVal = Math.max(
    10,
    ...monthlyTrend.flatMap((m) => [m.entradas, m.salidas])
  );
  const chartW = 340;
  const chartH = 156;
  const padX = 28;
  const padY = 18;
  const plotW = chartW - padX * 2;
  const plotH = chartH - padY * 2;

  const getPointX = (idx: number) =>
    padX + (idx / Math.max(1, monthlyTrend.length - 1)) * plotW;
  const getPointY = (val: number) =>
    padY + plotH - (val / maxLineVal) * plotH;

  const salidasPath = monthlyTrend
    .map((m, idx) => `${idx === 0 ? 'M' : 'L'} ${getPointX(idx)} ${getPointY(m.salidas)}`)
    .join(' ');
  const entradasPath = monthlyTrend
    .map((m, idx) => `${idx === 0 ? 'M' : 'L'} ${getPointX(idx)} ${getPointY(m.entradas)}`)
    .join(' ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Gráfica 1: Barras - Top de ítems más alquilados */}
      <div className="card-lift bg-white border border-[#E2E8F0] rounded-lg p-4 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-semibold text-[#1E1B4B]">
              Top de ítems más alquilados
            </h3>
            <p className="text-xs text-[#64748B]">
              Unidades acumuladas en proformas
            </p>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center space-y-2.5">
          {topRentedItems.map((item, idx) => {
            const widthPct = Math.max(8, Math.round((item.cantidad / maxBarValue) * 100));
            const isHovered = hoveredBarIdx === idx;
            const barColor =
              idx === 0 ? '#1E1B4B' : idx === 1 ? '#4F46E5' : '#6366F1';
            return (
              <div
                key={item.codigo}
                onMouseEnter={() => setHoveredBarIdx(idx)}
                onMouseLeave={() => setHoveredBarIdx(null)}
                className="group relative"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-[#0F172A] truncate pr-2">
                    {item.nombre}
                  </span>
                  <span className="font-semibold text-[#1E1B4B] tabular-nums shrink-0">
                    {item.cantidad} uds
                  </span>
                </div>
                <div className="h-2.5 w-full bg-[#F1F5F9] rounded-[4px] overflow-hidden">
                  <div
                    className="h-full rounded-[4px] transition-all duration-200"
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: isHovered ? '#F59E0B' : barColor,
                    }}
                  />
                </div>
                {isHovered && (
                  <div className="mt-1 text-[11px] text-[#64748B] tabular-nums">
                    Código {item.codigo} · Incluido en {item.proformasCount} proforma(s)
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Gráfica 2: Dona - Ocupado contra disponible */}
      <div className="card-lift bg-white border border-[#E2E8F0] rounded-lg p-4 flex flex-col">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-[#1E1B4B]">
            Ocupado contra disponible
          </h3>
          <p className="text-xs text-[#64748B]">
            Distribución actual de {stockSummary.total} unidades
          </p>
        </div>

        <div className="flex-1 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-center gap-5 py-2">
          <div className="relative w-36 h-36 shrink-0">
            <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth="16"
              />
              {/* Disponible */}
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#15803D"
                strokeWidth={hoveredDonutSlice === 'disponible' ? 19 : 16}
                strokeDasharray={`${availableDash} ${circumference}`}
                strokeDashoffset={-occupiedDash}
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredDonutSlice('disponible')}
                onMouseLeave={() => setHoveredDonutSlice(null)}
              />
              {/* Comprometido / Ocupado */}
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#F59E0B"
                strokeWidth={hoveredDonutSlice === 'comprometido' ? 19 : 16}
                strokeDasharray={`${occupiedDash} ${circumference}`}
                strokeDashoffset={0}
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredDonutSlice('comprometido')}
                onMouseLeave={() => setHoveredDonutSlice(null)}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-xl font-bold text-[#0F172A] tabular-nums">
                {hoveredDonutSlice === 'disponible'
                  ? `${stockSummary.pctDisponible}%`
                  : `${stockSummary.pctOcupado}%`}
              </span>
              <span className="text-[11px] text-[#64748B]">
                {hoveredDonutSlice === 'disponible' ? 'Disponible' : 'Ocupado'}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 w-full max-w-[190px]">
            <button
              type="button"
              onMouseEnter={() => setHoveredDonutSlice('comprometido')}
              onMouseLeave={() => setHoveredDonutSlice(null)}
              className={`w-full text-left p-2 rounded-md border transition-colors ${
                hoveredDonutSlice === 'comprometido'
                  ? 'border-[#F59E0B] bg-[#FEF3C7]/40'
                  : 'border-[#E2E8F0] bg-[#F8FAFC]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#B45309]">Comprometido</span>
                <span className="font-bold text-[#0F172A] tabular-nums">
                  {stockSummary.comprometido}
                </span>
              </div>
              <p className="text-[11px] text-[#64748B] tabular-nums mt-0.5">
                {stockSummary.pctOcupado}% del inventario
              </p>
            </button>

            <button
              type="button"
              onMouseEnter={() => setHoveredDonutSlice('disponible')}
              onMouseLeave={() => setHoveredDonutSlice(null)}
              className={`w-full text-left p-2 rounded-md border transition-colors ${
                hoveredDonutSlice === 'disponible'
                  ? 'border-[#15803D] bg-[#DCFCE7]/40'
                  : 'border-[#E2E8F0] bg-[#F8FAFC]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#15803D]">Disponible</span>
                <span className="font-bold text-[#0F172A] tabular-nums">
                  {stockSummary.disponible}
                </span>
              </div>
              <p className="text-[11px] text-[#64748B] tabular-nums mt-0.5">
                {stockSummary.pctDisponible}% listo para alquilar
              </p>
            </button>
          </div>
        </div>
      </div>

      {/* Gráfica 3: Línea - Tendencia de movimientos por mes */}
      <div className="card-lift bg-white border border-[#E2E8F0] rounded-lg p-4 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <h3 className="text-sm font-semibold text-[#1E1B4B]">
              Tendencia de movimientos por mes
            </h3>
            <p className="text-xs text-[#64748B]">
              Unidades movilizadas (Jul – Dic 2026)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs mb-2">
          <span className="inline-flex items-center gap-1.5 text-[#4F46E5] font-medium">
            <span className="w-3 h-0.5 bg-[#4F46E5] inline-block" />
            Salidas
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#B45309] font-medium">
            <span className="w-3 h-0.5 bg-[#F59E0B] inline-block" />
            Entradas
          </span>
        </div>

        <div className="relative flex-1 flex flex-col justify-center">
          <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-40 overflow-visible">
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const y = padY + plotH * t;
              return (
                <line
                  key={t}
                  x1={padX}
                  x2={chartW - padX}
                  y1={y}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                />
              );
            })}

            <path
              d={salidasPath}
              fill="none"
              stroke="#4F46E5"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={entradasPath}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {monthlyTrend.map((m, idx) => {
              const x = getPointX(idx);
              const yOut = getPointY(m.salidas);
              const yIn = getPointY(m.entradas);
              const active = hoveredMonthIdx === idx;
              return (
                <g
                  key={m.key}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredMonthIdx(idx)}
                  onMouseLeave={() => setHoveredMonthIdx(null)}
                >
                  {active && (
                    <line
                      x1={x}
                      x2={x}
                      y1={padY}
                      y2={padY + plotH}
                      stroke="#CBD5E1"
                      strokeWidth="1"
                    />
                  )}
                  <circle
                    cx={x}
                    cy={yOut}
                    r={active ? 5 : 3.5}
                    fill="#4F46E5"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={x}
                    cy={yIn}
                    r={active ? 5 : 3.5}
                    fill="#F59E0B"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <rect
                    x={x - 16}
                    y={padY}
                    width={32}
                    height={plotH + 20}
                    fill="transparent"
                  />
                  <text
                    x={x}
                    y={chartH - 2}
                    textAnchor="middle"
                    fontSize="10"
                    fill={active ? '#1E1B4B' : '#64748B'}
                    fontWeight={active ? '600' : '400'}
                  >
                    {m.label}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="mt-1 min-h-[20px] text-xs text-[#64748B] flex items-center justify-between border-t border-[#F1F5F9] pt-1.5 tabular-nums">
            {hoveredMonthIdx !== null ? (
              <>
                <span className="font-medium text-[#1E1B4B]">
                  {monthlyTrend[hoveredMonthIdx].label} 2026
                </span>
                <span>
                  Salidas: <strong className="text-[#4F46E5]">{monthlyTrend[hoveredMonthIdx].salidas}</strong> · Entradas:{' '}
                  <strong className="text-[#B45309]">{monthlyTrend[hoveredMonthIdx].entradas}</strong>
                </span>
              </>
            ) : (
              <span>Pasa el cursor sobre un mes para ver el detalle</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
