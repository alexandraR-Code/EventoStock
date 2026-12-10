import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, AlertCircle } from 'lucide-react';
import { InventoryCategory, InventoryItem } from '../../types';
import { formatCurrency, getAvailableStock } from '../../utils/formatters';
import { DataTable, TableColumn } from '../ui/DataTable';
import { Modal } from '../ui/Modal';
import { StockTag } from '../ui/StatusBadge';

interface InventarioViewProps {
  inventory: InventoryItem[];
  onCreateItem: (item: Omit<InventoryItem, 'id' | 'stockComprometido'>) => void;
  onUpdateItem: (item: InventoryItem) => void;
  onDeleteItem: (itemId: string) => void;
}

const CATEGORIES: InventoryCategory[] = [
  'Sillas',
  'Mesas',
  'Mantelería',
  'Decoración',
  'Iluminación',
];

export const InventarioView: React.FC<InventarioViewProps> = ({
  inventory,
  onCreateItem,
  onUpdateItem,
  onDeleteItem,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<InventoryItem | null>(null);
  const [detailItemId, setDetailItemId] = useState<string | null>(null);
  const detailItem = detailItemId
    ? inventory.find((i) => i.id === detailItemId) ?? null
    : null;

  // Form states
  const [codigo, setCodigo] = useState('');
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState<InventoryCategory>('Sillas');
  const [costo, setCosto] = useState('5.00');
  const [ubicacion, setUbicacion] = useState('');
  const [stockTotal, setStockTotal] = useState('10');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inventory.filter((item) => {
      const matchesCat =
        categoryFilter === 'Todas' || item.categoria === categoryFilter;
      const matchesSearch =
        !q ||
        item.codigo.toLowerCase().includes(q) ||
        item.nombre.toLowerCase().includes(q) ||
        item.ubicacion.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [inventory, search, categoryFilter]);

  const openCreateModal = () => {
    setEditingItem(null);
    setCodigo('');
    setNombre('');
    setCategoria('Sillas');
    setCosto('5.00');
    setUbicacion('Bodega A · Rack 1');
    setStockTotal('20');
    setFormOpen(true);
  };

  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setCodigo(item.codigo);
    setNombre(item.nombre);
    setCategoria(item.categoria);
    setCosto(String(item.costo));
    setUbicacion(item.ubicacion);
    setStockTotal(String(item.stockTotal));
    setFormOpen(true);
  };

  const normalizedCode = codigo.trim().toUpperCase();
  const isDuplicateCode = useMemo(() => {
    if (!normalizedCode) return false;
    return inventory.some(
      (i) =>
        i.codigo.toUpperCase() === normalizedCode &&
        (!editingItem || i.id !== editingItem.id)
    );
  }, [inventory, normalizedCode, editingItem]);

  const numericTotal = Number(stockTotal) || 0;
  const minAllowedTotal = editingItem ? editingItem.stockComprometido : 0;
  const isTotalBelowCommitted = numericTotal < minAllowedTotal;

  const canSave =
    normalizedCode.length > 0 &&
    nombre.trim().length > 0 &&
    !isDuplicateCode &&
    !isTotalBelowCommitted &&
    numericTotal >= 0;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;

    if (editingItem) {
      onUpdateItem({
        ...editingItem,
        codigo: normalizedCode,
        nombre: nombre.trim(),
        categoria,
        costo: Math.max(0, Number(costo) || 0),
        ubicacion: ubicacion.trim() || 'Bodega principal',
        stockTotal: Math.max(minAllowedTotal, numericTotal),
      });
    } else {
      onCreateItem({
        codigo: normalizedCode,
        nombre: nombre.trim(),
        categoria,
        costo: Math.max(0, Number(costo) || 0),
        ubicacion: ubicacion.trim() || 'Bodega principal',
        stockTotal: Math.max(0, numericTotal),
      });
    }
    setFormOpen(false);
  };

  const columns: TableColumn<InventoryItem>[] = [
    {
      key: 'codigo',
      header: 'Código',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#1E1B4B]">
          {row.codigo}
        </span>
      ),
    },
    {
      key: 'nombre',
      header: 'Nombre',
      render: (row) => (
        <span className="font-medium text-[#0F172A]">{row.nombre}</span>
      ),
    },
    {
      key: 'categoria',
      header: 'Categoría',
      render: (row) => <span className="text-[#64748B]">{row.categoria}</span>,
    },
    {
      key: 'costo',
      header: 'Tarifa unit.',
      align: 'right',
      render: (row) => (
        <span className="font-medium tabular-nums">{formatCurrency(row.costo)}</span>
      ),
    },
    {
      key: 'ubicacion',
      header: 'Ubicación',
      render: (row) => <span className="text-xs text-[#64748B]">{row.ubicacion}</span>,
    },
    {
      key: 'stockTotal',
      header: 'Total',
      align: 'center',
      render: (row) => <StockTag type="total" value={row.stockTotal} />,
    },
    {
      key: 'stockComprometido',
      header: 'Comprometido',
      align: 'center',
      render: (row) => <StockTag type="comprometido" value={row.stockComprometido} />,
    },
    {
      key: 'stockDisponible',
      header: 'Disponible',
      align: 'center',
      render: (row) => <StockTag type="disponible" value={getAvailableStock(row)} />,
    },
    {
      key: 'acciones',
      header: 'Acciones',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openEditModal(row)}
            title="Editar artículo"
            aria-label={`Editar ${row.nombre}`}
            className="p-1.5 rounded-[6px] text-[#4F46E5] hover:bg-[#EEF2FF] transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeletingItem(row)}
            title="Eliminar artículo"
            aria-label={`Eliminar ${row.nombre}`}
            className="p-1.5 rounded-[6px] text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEE2E2] transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Barra de filtros y creación */}
      <div className="card-lift bg-white border border-[#E2E8F0] rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar código, nombre o ubicación..."
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
          >
            <option value="Todas">Todas las categorías</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[#1E1B4B] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo artículo</span>
        </button>
      </div>

      {/* Tabla de inventario */}
      <DataTable
        columns={columns}
        data={filtered}
        keyExtractor={(row) => row.id}
        onRowClick={(row) => setDetailItemId(row.id)}
        rowLabel={(row) => `Ver detalle de ${row.nombre}`}
        emptyTitle="No se encontraron artículos"
        emptyDescription="Prueba con otro término de búsqueda o agrega un artículo nuevo al catálogo."
      />

      {/* Modal de detalle del artículo */}
      <Modal
        isOpen={Boolean(detailItem)}
        onClose={() => setDetailItemId(null)}
        title={detailItem ? `Artículo · ${detailItem.codigo}` : 'Detalle del artículo'}
        subtitle={detailItem ? detailItem.nombre : ''}
        size="md"
      >
        {detailItem && (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-[#64748B]">Código</dt>
                <dd className="font-mono font-semibold text-[#1E1B4B]">{detailItem.codigo}</dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Nombre</dt>
                <dd className="font-medium text-[#0F172A]">{detailItem.nombre}</dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Categoría</dt>
                <dd className="text-[#0F172A]">{detailItem.categoria}</dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Tarifa unitaria</dt>
                <dd className="font-medium text-[#0F172A] tabular-nums">
                  {formatCurrency(detailItem.costo)}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#64748B]">Ubicación</dt>
                <dd className="text-[#0F172A]">{detailItem.ubicacion}</dd>
              </div>
            </dl>

            <div className="grid grid-cols-3 gap-2.5">
              {[
                { label: 'Total', type: 'total' as const, value: detailItem.stockTotal },
                { label: 'Comprometido', type: 'comprometido' as const, value: detailItem.stockComprometido },
                { label: 'Disponible', type: 'disponible' as const, value: getAvailableStock(detailItem) },
              ].map((s) => (
                <div
                  key={s.type}
                  className="border border-[#C7D2FE] rounded-[6px] p-3 bg-[#F8FAFC] text-center"
                >
                  <p className="text-[11px] text-[#64748B] mb-1">{s.label}</p>
                  <StockTag type={s.type} value={s.value} />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setDetailItemId(null)}
                className="px-3.5 py-2 rounded-[6px] border border-[#C7D2FE] text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => {
                  const item = detailItem;
                  setDetailItemId(null);
                  openEditModal(item);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#1E1B4B] hover:bg-[#312E81] text-white text-xs font-semibold"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Editar</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Crear / Editar */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingItem ? `Editar ${editingItem.codigo}` : 'Nuevo artículo de inventario'}
        subtitle="El código debe ser único en todo el catálogo."
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
                Código único *
              </label>
              <input
                type="text"
                required
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="Ej. SIL-003"
                className={`w-full px-3 py-1.5 text-xs font-mono uppercase border rounded-[6px] focus:outline-none ${
                  isDuplicateCode
                    ? 'border-[#DC2626] bg-[#FEE2E2]/40 text-[#DC2626]'
                    : 'border-[#E2E8F0] focus:border-[#4F46E5]'
                }`}
              />
              {isDuplicateCode && (
                <p className="mt-1 text-[11px] font-medium text-[#DC2626] flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Este código ya existe en el inventario.</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
                Categoría
              </label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value as InventoryCategory)}
                className="w-full px-3 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#0F172A] mb-1">
              Nombre del artículo *
            </label>
            <input
              type="text"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Silla Tiffany dorada"
              className="w-full px-3 py-1.5 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
                Tarifa alquiler ($)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={costo}
                onChange={(e) => setCosto(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
                Stock total
              </label>
              <input
                type="number"
                min={minAllowedTotal}
                value={stockTotal}
                onChange={(e) => setStockTotal(e.target.value)}
                className={`w-full px-3 py-1.5 text-xs border rounded-[6px] focus:outline-none tabular-nums ${
                  isTotalBelowCommitted
                    ? 'border-[#DC2626] bg-[#FEE2E2]/40'
                    : 'border-[#E2E8F0] focus:border-[#4F46E5]'
                }`}
              />
              {isTotalBelowCommitted && (
                <p className="mt-1 text-[11px] text-[#DC2626]">
                  Mínimo {minAllowedTotal} (comprometido).
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
                Ubicación
              </label>
              <input
                type="text"
                value={ubicacion}
                onChange={(e) => setUbicacion(e.target.value)}
                placeholder="Bodega A · Rack 1"
                className="w-full px-3 py-1.5 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-3.5 py-2 rounded-[6px] border border-[#C7D2FE] text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="px-4 py-2 rounded-[6px] bg-[#1E1B4B] hover:bg-[#312E81] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors"
            >
              {editingItem ? 'Guardar cambios' : 'Crear artículo'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Confirmar Eliminación */}
      <Modal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        title="Eliminar artículo"
        size="sm"
      >
        {deletingItem && (
          <div className="space-y-4">
            {deletingItem.stockComprometido > 0 ? (
              <div className="p-3 rounded-[6px] bg-[#FEE2E2] text-[#DC2626] text-xs">
                No puedes eliminar <strong>{deletingItem.nombre}</strong> porque tiene{' '}
                <strong>{deletingItem.stockComprometido} unidades comprometidas</strong>{' '}
                en proformas activas.
              </div>
            ) : (
              <p className="text-xs text-[#0F172A]">
                ¿Seguro que deseas eliminar <strong>{deletingItem.nombre}</strong> (
                <span className="font-mono">{deletingItem.codigo}</span>) del catálogo?
                Esta acción no se puede deshacer.
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="px-3.5 py-2 rounded-[6px] border border-[#C7D2FE] text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deletingItem.stockComprometido > 0}
                onClick={() => {
                  onDeleteItem(deletingItem.id);
                  setDeletingItem(null);
                }}
                className="px-4 py-2 rounded-[6px] bg-[#DC2626] hover:bg-[#B91C1C] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-semibold"
              >
                Eliminar
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
