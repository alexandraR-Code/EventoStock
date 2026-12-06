import {
  InventoryItem,
  Proforma,
  ProformaUnifiedStatus,
} from '../types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(isoString: string): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export function formatDateTimeWithSeconds(isoString: string): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
}

export function getAvailableStock(item: InventoryItem): number {
  return Math.max(0, item.stockTotal - item.stockComprometido);
}

export function calculateProformaTotal(proforma: Pick<Proforma, 'items' | 'duracion' | 'precioGlobalPorUnidad'>): number {
  const itemsSubtotal = proforma.items.reduce(
    (sum, item) => sum + item.cantidadSolicitada * item.precioUnitario,
    0
  );
  const globalFee =
    proforma.precioGlobalPorUnidad && proforma.precioGlobalPorUnidad > 0
      ? proforma.duracion * proforma.precioGlobalPorUnidad
      : 0;
  return Number((itemsSubtotal + globalFee).toFixed(2));
}

export function calculateProformaBalance(proforma: Proforma): number {
  const total = calculateProformaTotal(proforma);
  return Math.max(0, Number((total - proforma.pagado).toFixed(2)));
}

export function getProformaUnifiedStatus(proforma: Proforma): ProformaUnifiedStatus {
  if (proforma.cumplida) {
    return 'Cumplida';
  }
  const saldo = calculateProformaBalance(proforma);
  if (!proforma.retirado && saldo > 0) {
    return 'Pendiente de retiro y pago';
  }
  if (!proforma.retirado && saldo <= 0) {
    return 'Pendiente de retiro, pagado';
  }
  if (proforma.retirado && saldo > 0) {
    return 'Retirado, pendiente de pago';
  }
  return 'Retirado y pagado';
}

export function downloadCSV(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (value: string | number): string => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadJSON(filename: string, data: unknown): void {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
