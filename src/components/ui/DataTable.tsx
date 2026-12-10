import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { getClickableRowProps } from '../../utils/rowClick';

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  className?: string;
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  /** Filas por página iniciales. */
  pageSize?: number;
  /** Opciones del selector de filas por página. */
  pageSizeOptions?: number[];
  /** Si se indica, un clic en cualquier parte de la fila (salvo botones) abre su detalle. */
  onRowClick?: (row: T) => void;
  /** Texto accesible de la fila clicable, p. ej. "Ver proforma PRF-001". */
  rowLabel?: (row: T) => string;
}

const DEFAULT_PAGE_SIZE = 10;
const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50];

/** Devuelve los números de página a mostrar, con 'ellipsis' donde se omiten páginas. */
function getPageItems(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((p) => pages.add(p));
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((p) => pages.add(p));

  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const items: (number | 'ellipsis')[] = [];
  sorted.forEach((p, idx) => {
    if (idx > 0 && p - sorted[idx - 1] > 1) items.push('ellipsis');
    items.push(p);
  });
  return items;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  emptyTitle = 'Sin registros para mostrar',
  emptyDescription = 'Ajusta los filtros de búsqueda o registra un nuevo elemento.',
  emptyAction,
  pageSize: initialPageSize = DEFAULT_PAGE_SIZE,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  onRowClick,
  rowLabel,
}: DataTableProps<T>) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const totalRows = data.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));

  // Al cambiar la cantidad de registros (filtros, búsqueda, altas o bajas) se vuelve a la primera página.
  useEffect(() => {
    setPage(1);
  }, [totalRows]);

  // Nunca quedarse en una página que ya no existe.
  const currentPage = Math.min(page, totalPages);

  const pageData = useMemo(
    () => data.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [data, currentPage, pageSize],
  );

  const sizeOptions = useMemo(
    () => [...new Set([...pageSizeOptions, initialPageSize])].sort((a, b) => a - b),
    [pageSizeOptions, initialPageSize],
  );

  if (totalRows === 0) {
    return (
      <div className="card-lift bg-white border border-[#E2E8F0] rounded-lg px-6 py-10 text-center">
        <p className="text-sm font-semibold text-[#0F172A]">{emptyTitle}</p>
        <p className="text-xs text-[#64748B] mt-1 max-w-md mx-auto">
          {emptyDescription}
        </p>
        {emptyAction && <div className="mt-4">{emptyAction}</div>}
      </div>
    );
  }

  const firstRow = (currentPage - 1) * pageSize + 1;
  const lastRow = Math.min(currentPage * pageSize, totalRows);
  const goTo = (p: number) => setPage(Math.min(Math.max(1, p), totalPages));

  const navButton =
    'inline-flex items-center justify-center h-7 min-w-7 px-1.5 rounded-md border border-[#C7D2FE] bg-white text-[#334155] text-xs transition-colors hover:bg-[#F1F5F9] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white';

  return (
    <div className="card-surface bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="bg-[#1E1B4B] text-white">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-3.5 py-2.5 text-xs font-semibold tracking-wide whitespace-nowrap ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                  } ${col.className ?? ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {pageData.map((row) => (
              <tr
                key={keyExtractor(row)}
                className={`group transition-colors hover:bg-[#C7D2FE] ${
                  onRowClick
                    ? 'cursor-pointer focus-visible:outline-none focus-visible:bg-[#C7D2FE]'
                    : ''
                }`}
                {...(onRowClick
                  ? getClickableRowProps(
                      () => onRowClick(row),
                      rowLabel ? rowLabel(row) : 'Ver detalle'
                    )
                  : {})}
              >
                {columns.map((col, colIdx) => (
                  <td
                    key={col.key}
                    className={`px-3.5 py-2.5 text-[13px] text-[#0F172A] align-middle transition-shadow ${
                      colIdx === 0
                        ? 'group-hover:shadow-[inset_4px_0_0_#4F46E5] group-focus-visible:shadow-[inset_4px_0_0_#4F46E5]'
                        : ''
                    } ${
                      col.align === 'right'
                        ? 'text-right tabular-nums'
                        : col.align === 'center'
                          ? 'text-center'
                          : 'text-left'
                    } ${col.className ?? ''}`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-3.5 py-2.5 border-t border-[#E2E8F0] bg-[#F8FAFC] text-xs text-[#64748B]">
        <div className="flex items-center gap-3">
          <span className="tabular-nums">
            Mostrando <span className="font-semibold text-[#0F172A]">{firstRow}</span>–
            <span className="font-semibold text-[#0F172A]">{lastRow}</span> de{' '}
            <span className="font-semibold text-[#0F172A]">{totalRows}</span>
          </span>
          <label className="flex items-center gap-1.5">
            <span>Filas por página</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="h-7 rounded-md border border-[#E2E8F0] bg-white px-1.5 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/40"
            >
              {sizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        </div>

        <nav className="flex items-center gap-1" aria-label="Paginación">
          <button
            type="button"
            className={navButton}
            onClick={() => goTo(1)}
            disabled={currentPage === 1}
            aria-label="Primera página"
            title="Primera página"
          >
            <ChevronsLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            className={navButton}
            onClick={() => goTo(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Página anterior"
            title="Página anterior"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          {getPageItems(currentPage, totalPages).map((item, idx) =>
            item === 'ellipsis' ? (
              <span key={`e-${idx}`} className="px-1 select-none">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => goTo(item)}
                aria-current={item === currentPage ? 'page' : undefined}
                className={
                  item === currentPage
                    ? 'inline-flex items-center justify-center h-7 min-w-7 px-1.5 rounded-md border border-[#1E1B4B] bg-[#1E1B4B] text-white text-xs font-semibold tabular-nums'
                    : `${navButton} tabular-nums`
                }
              >
                {item}
              </button>
            ),
          )}

          <button
            type="button"
            className={navButton}
            onClick={() => goTo(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Página siguiente"
            title="Página siguiente"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            className={navButton}
            onClick={() => goTo(totalPages)}
            disabled={currentPage === totalPages}
            aria-label="Última página"
            title="Última página"
          >
            <ChevronsRight className="w-3.5 h-3.5" />
          </button>
        </nav>
      </div>
    </div>
  );
}
