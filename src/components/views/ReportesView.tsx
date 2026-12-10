import React, { useMemo, useState } from 'react';
import {
  Boxes,
  ClipboardCheck,
  DatabaseBackup,
  Download,
  FileSpreadsheet,
  FileText,
  History,
} from 'lucide-react';
import {
  InventoryItem,
  MovementRecord,
  Proforma,
  ReceptionRecord,
} from '../../types';
import {
  calculateProformaBalance,
  calculateProformaTotal,
  downloadCSV,
  downloadJSON,
  formatDateTimeWithSeconds,
  getAvailableStock,
  getProformaUnifiedStatus,
} from '../../utils/formatters';

interface ReportesViewProps {
  inventory: InventoryItem[];
  proformas: Proforma[];
  movements: MovementRecord[];
  receptions: ReceptionRecord[];
  onNotify: (type: 'exito' | 'info', title: string, description?: string) => void;
}

export const ReportesView: React.FC<ReportesViewProps> = ({
  inventory,
  proformas,
  movements,
  receptions,
  onNotify,
}) => {
  const [dateFrom, setDateFrom] = useState('2026-11-01');
  const [dateTo, setDateTo] = useState('2026-12-31');
  const [lastBackup, setLastBackup] = useState<string | null>(() => {
    try {
      return localStorage.getItem('eventostock_last_backup');
    } catch {
      return null;
    }
  });

  const inDateRange = (isoDate: string) => {
    const day = isoDate.slice(0, 10);
    if (dateFrom && day < dateFrom) return false;
    if (dateTo && day > dateTo) return false;
    return true;
  };

  const filteredProformas = useMemo(
    () => proformas.filter((p) => inDateRange(p.fechaCreacion)),
    [proformas, dateFrom, dateTo]
  );

  const filteredMovements = useMemo(
    () => movements.filter((m) => inDateRange(m.fechaHora)),
    [movements, dateFrom, dateTo]
  );

  const filteredReceptions = useMemo(
    () => receptions.filter((r) => inDateRange(r.fechaRecepcion)),
    [receptions, dateFrom, dateTo]
  );

  const exportInventory = (format: 'csv' | 'json') => {
    if (format === 'json') {
      downloadJSON('inventario_eventostock.json', inventory);
    } else {
      downloadCSV(
        'inventario_eventostock.csv',
        ['Código', 'Nombre', 'Categoría', 'Tarifa', 'Ubicación', 'Total', 'Comprometido', 'Disponible'],
        inventory.map((i) => [
          i.codigo,
          i.nombre,
          i.categoria,
          i.costo,
          i.ubicacion,
          i.stockTotal,
          i.stockComprometido,
          getAvailableStock(i),
        ])
      );
    }
    onNotify('exito', `Inventario exportado en ${format.toUpperCase()}`);
  };

  const exportProformas = (format: 'csv' | 'json') => {
    if (format === 'json') {
      downloadJSON('proformas_eventostock.json', filteredProformas);
    } else {
      downloadCSV(
        'proformas_eventostock.csv',
        ['Número', 'Cliente', 'Fecha Evento', 'Duración', 'Total', 'Pagado', 'Saldo', 'Estado'],
        filteredProformas.map((p) => [
          p.numero,
          p.clienteNombre,
          p.fechaEvento,
          `${p.duracion} ${p.unidadAlquiler}`,
          calculateProformaTotal(p),
          p.pagado,
          calculateProformaBalance(p),
          getProformaUnifiedStatus(p),
        ])
      );
    }
    onNotify(
      'exito',
      `Proformas exportadas en ${format.toUpperCase()}`,
      `${filteredProformas.length} registros incluidos en el rango.`
    );
  };

  const exportMovements = (format: 'csv' | 'json') => {
    if (format === 'json') {
      downloadJSON('movimientos_eventostock.json', filteredMovements);
    } else {
      downloadCSV(
        'movimientos_eventostock.csv',
        ['Fecha y Hora', 'Tipo', 'Código', 'Ítem', 'Cantidad', 'Motivo', 'Nota', 'Usuario'],
        filteredMovements.map((m) => [
          formatDateTimeWithSeconds(m.fechaHora),
          m.tipo,
          m.itemCodigo,
          m.itemNombre,
          m.cantidad,
          m.motivo,
          m.nota,
          m.usuario,
        ])
      );
    }
    onNotify(
      'exito',
      `Movimientos exportados en ${format.toUpperCase()}`,
      `${filteredMovements.length} registros en el rango seleccionado.`
    );
  };

  const exportReceptions = (format: 'csv' | 'json') => {
    if (format === 'json') {
      downloadJSON('recepciones_eventostock.json', filteredReceptions);
    } else {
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
        'recepciones_eventostock.csv',
        ['Proforma', 'Cliente', 'Fecha', 'Usuario', 'Resultado', 'Código', 'Artículo', 'Entregado', 'Recibido', 'Estado Ítem'],
        rows
      );
    }
    onNotify(
      'exito',
      `Recepciones exportadas en ${format.toUpperCase()}`,
      `${filteredReceptions.length} recepciones procesadas.`
    );
  };

  const handleSimulatedBackup = () => {
    const now = new Date().toISOString();
    const snapshot = {
      generadoEn: now,
      versionPrototipo: '1.0',
      inventario: inventory,
      proformas,
      movimientos: movements,
      recepciones: receptions,
    };
    try {
      localStorage.setItem('eventostock_backup_snapshot', JSON.stringify(snapshot));
      localStorage.setItem('eventostock_last_backup', now);
    } catch {
      // Ignore storage limits in sandboxed browsers
    }
    setLastBackup(now);
    downloadJSON(`respaldo_local_eventostock_${now.slice(0, 10)}.json`, snapshot);
    onNotify(
      'exito',
      'Respaldo local generado correctamente',
      'Se guardó una copia simulada en el navegador y se descargó el archivo JSON.'
    );
  };

  const reportCards = [
    {
      title: 'Inventario actual',
      description: `${inventory.length} artículos registrados con stock total, comprometido y disponible.`,
      icon: <Boxes className="w-5 h-5 text-[#4F46E5]" />,
      onCsv: () => exportInventory('csv'),
      onJson: () => exportInventory('json'),
    },
    {
      title: 'Proformas en rango',
      description: `${filteredProformas.length} proforma(s) encontradas entre las fechas seleccionadas.`,
      icon: <FileText className="w-5 h-5 text-[#4F46E5]" />,
      onCsv: () => exportProformas('csv'),
      onJson: () => exportProformas('json'),
    },
    {
      title: 'Movimientos y auditoría',
      description: `${filteredMovements.length} movimiento(s) de entrada y salida en el rango elegido.`,
      icon: <History className="w-5 h-5 text-[#4F46E5]" />,
      onCsv: () => exportMovements('csv'),
      onJson: () => exportMovements('json'),
    },
    {
      title: 'Historial de recepciones',
      description: `${filteredReceptions.length} recepción(es) completadas en el rango seleccionado.`,
      icon: <ClipboardCheck className="w-5 h-5 text-[#4F46E5]" />,
      onCsv: () => exportReceptions('csv'),
      onJson: () => exportReceptions('json'),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Filtro de rango de fechas */}
      <div className="card-lift bg-white border border-[#E2E8F0] rounded-lg p-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md flex-1">
          <div>
            <label className="block text-xs font-medium text-[#0F172A] mb-1">
              Desde
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-3 py-1.5 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#0F172A] mb-1">
              Hasta
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-3 py-1.5 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5] tabular-nums"
            />
          </div>
        </div>

        <div className="flex flex-col sm:items-end gap-1">
          <button
            type="button"
            onClick={handleSimulatedBackup}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-[6px] bg-[#1E1B4B] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <DatabaseBackup className="w-4 h-4 text-[#F59E0B]" />
            <span>Respaldo local (simulado)</span>
          </button>
          {lastBackup && (
            <span className="text-[11px] text-[#64748B] tabular-nums">
              Último respaldo: {formatDateTimeWithSeconds(lastBackup)}
            </span>
          )}
        </div>
      </div>

      {/* Tarjetas de exportación */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reportCards.map((card) => (
          <div
            key={card.title}
            className="card-lift bg-white border border-[#E2E8F0] rounded-lg p-4 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-md bg-[#EEF2FF] flex items-center justify-center shrink-0">
                {card.icon}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#1E1B4B]">
                  {card.title}
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {card.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={card.onCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Exportar CSV</span>
              </button>
              <button
                type="button"
                onClick={card.onJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#C7D2FE] hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-medium transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#4F46E5]" />
                <span>Exportar JSON</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
