import React, { useCallback, useMemo, useState } from 'react';
import { initialInventory } from './data/mockInventory';
import { initialMovements } from './data/mockMovements';
import { initialProformas } from './data/mockProformas';
import { initialReceptions } from './data/mockReceptions';
import { initialUsers } from './data/mockUsers';
import {
  InventoryItem,
  MovementRecord,
  NavSection,
  PaymentRecord,
  Proforma,
  ProformaItem,
  ReceptionItemDetail,
  ReceptionRecord,
  RentalDurationUnit,
  ToastMessage,
  ToastType,
  User,
} from './types';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { ToastContainer } from './components/ui/ToastContainer';
import { LoginView } from './components/views/LoginView';
import { DashboardView } from './components/views/DashboardView';
import { InventarioView } from './components/views/InventarioView';
import { ProformasView } from './components/views/ProformasView';
import { SalidasView } from './components/views/SalidasView';
import { RecepcionesView } from './components/views/RecepcionesView';
import { PagosView } from './components/views/PagosView';
import { MovimientosView } from './components/views/MovimientosView';
import { ReportesView } from './components/views/ReportesView';
import { UsuariosView } from './components/views/UsuariosView';
import { ProformaFormModal } from './components/modals/ProformaFormModal';
import { ProformaPrintModal } from './components/modals/ProformaPrintModal';
import { RegistrarSalidaModal } from './components/modals/RegistrarSalidaModal';
import { RegistrarRecepcionModal } from './components/modals/RegistrarRecepcionModal';
import { RegistrarPagoModal } from './components/modals/RegistrarPagoModal';

export default function App() {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [proformas, setProformas] = useState<Proforma[]>(initialProformas);
  const [movements, setMovements] = useState<MovementRecord[]>(initialMovements);
  const [receptions, setReceptions] = useState<ReceptionRecord[]>(initialReceptions);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Modal states
  const [proformaFormOpen, setProformaFormOpen] = useState(false);
  const [editingProforma, setEditingProforma] = useState<Proforma | null>(null);
  const [printingProforma, setPrintingProforma] = useState<Proforma | null>(null);
  const [salidaProforma, setSalidaProforma] = useState<Proforma | null>(null);
  const [recepcionProforma, setRecepcionProforma] = useState<Proforma | null>(null);
  const [pagoProforma, setPagoProforma] = useState<Proforma | null>(null);

  const addToast = useCallback(
    (type: ToastType, title: string, description?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, description }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const nextProformaNumber = useMemo(() => {
    const num = proformas.length + 1;
    return `PRO-2026-${String(num).padStart(3, '0')}`;
  }, [proformas.length]);

  const handleLogin = (user: User) => {
    const now = new Date().toISOString();
    const updatedUser = { ...user, ultimoAcceso: now };
    setUsers((prev) => prev.map((u) => (u.id === user.id ? updatedUser : u)));
    setCurrentUser(updatedUser);
    setActiveSection('dashboard');
    addToast('info', `Bienvenido, ${user.nombre}`, `Sesión iniciada como ${user.rol}.`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setMobileMenuOpen(false);
  };

  // Inventory handlers
  const handleCreateInventoryItem = (
    data: Omit<InventoryItem, 'id' | 'stockComprometido'>
  ) => {
    const newItem: InventoryItem = {
      ...data,
      id: `inv-${Date.now()}`,
      stockComprometido: 0,
    };
    setInventory((prev) => [newItem, ...prev]);
    if (data.stockTotal > 0) {
      setMovements((prev) => [
        {
          id: `mov-${Date.now()}`,
          tipo: 'entrada',
          itemId: newItem.id,
          itemCodigo: newItem.codigo,
          itemNombre: newItem.nombre,
          cantidad: data.stockTotal,
          motivo: 'Alta en catálogo',
          nota: `Stock inicial registrado en ${data.ubicacion}`,
          usuario: currentUser?.nombre || 'Sistema',
          fechaHora: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
    addToast('exito', 'Artículo agregado', `${newItem.codigo} — ${newItem.nombre}`);
  };

  const handleUpdateInventoryItem = (updated: InventoryItem) => {
    const prevItem = inventory.find((i) => i.id === updated.id);
    setInventory((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    if (prevItem && prevItem.stockTotal !== updated.stockTotal) {
      const diff = updated.stockTotal - prevItem.stockTotal;
      setMovements((prev) => [
        {
          id: `mov-${Date.now()}`,
          tipo: diff > 0 ? 'entrada' : 'salida',
          itemId: updated.id,
          itemCodigo: updated.codigo,
          itemNombre: updated.nombre,
          cantidad: Math.abs(diff),
          motivo: 'Ajuste manual de inventario',
          nota: `Stock total actualizado de ${prevItem.stockTotal} a ${updated.stockTotal}`,
          usuario: currentUser?.nombre || 'Sistema',
          fechaHora: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
    addToast('exito', 'Artículo actualizado', `${updated.codigo} — ${updated.nombre}`);
  };

  const handleDeleteInventoryItem = (itemId: string) => {
    const target = inventory.find((i) => i.id === itemId);
    setInventory((prev) => prev.filter((i) => i.id !== itemId));
    addToast('aviso', 'Artículo eliminado', target ? target.nombre : undefined);
  };

  // Proforma create / edit (recalculates stockComprometido coherently)
  const handleSaveProforma = (data: {
    id?: string;
    numero: string;
    clienteNombre: string;
    clienteTelefono: string;
    clienteCorreo: string;
    fechaEvento: string;
    unidadAlquiler: RentalDurationUnit;
    duracion: number;
    precioGlobalPorUnidad?: number;
    items: ProformaItem[];
  }) => {
    const now = new Date().toISOString();

    if (data.id) {
      const existing = proformas.find((p) => p.id === data.id);
      if (!existing) return;

      // Update stockComprometido delta
      setInventory((prevInv) =>
        prevInv.map((inv) => {
          const prevQty = existing.cumplida
            ? 0
            : existing.items
                .filter((it) => it.itemId === inv.id)
                .reduce((s, it) => s + it.cantidadSolicitada, 0);
          const nextQty = existing.cumplida
            ? 0
            : data.items
                .filter((it) => it.itemId === inv.id)
                .reduce((s, it) => s + it.cantidadSolicitada, 0);
          const delta = nextQty - prevQty;
          return {
            ...inv,
            stockComprometido: Math.max(0, inv.stockComprometido + delta),
          };
        })
      );

      setProformas((prev) =>
        prev.map((p) =>
          p.id === data.id
            ? {
                ...p,
                clienteNombre: data.clienteNombre,
                clienteTelefono: data.clienteTelefono,
                clienteCorreo: data.clienteCorreo,
                fechaEvento: data.fechaEvento,
                unidadAlquiler: data.unidadAlquiler,
                duracion: data.duracion,
                precioGlobalPorUnidad: data.precioGlobalPorUnidad,
                items: data.items,
              }
            : p
        )
      );
      addToast('exito', `Proforma ${data.numero} actualizada`);
    } else {
      const created: Proforma = {
        id: `pro-${Date.now()}`,
        numero: data.numero,
        clienteNombre: data.clienteNombre,
        clienteTelefono: data.clienteTelefono,
        clienteCorreo: data.clienteCorreo,
        fechaEvento: data.fechaEvento,
        fechaCreacion: now,
        unidadAlquiler: data.unidadAlquiler,
        duracion: data.duracion,
        precioGlobalPorUnidad: data.precioGlobalPorUnidad,
        items: data.items,
        pagado: 0,
        pagos: [],
        retirado: false,
        cumplida: false,
      };

      setInventory((prevInv) =>
        prevInv.map((inv) => {
          const reserved = data.items
            .filter((it) => it.itemId === inv.id)
            .reduce((s, it) => s + it.cantidadSolicitada, 0);
          if (reserved === 0) return inv;
          return {
            ...inv,
            stockComprometido: inv.stockComprometido + reserved,
          };
        })
      );

      setProformas((prev) => [created, ...prev]);
      addToast('exito', `Proforma ${created.numero} creada`, 'Stock comprometido reservado.');
    }
  };

  // Registrar salida
  const handleConfirmSalida = (
    proformaId: string,
    deliveredMap: Record<string, number>,
    observaciones: string
  ) => {
    const target = proformas.find((p) => p.id === proformaId);
    if (!target) return;

    const now = new Date().toISOString();
    const newMovements: MovementRecord[] = [];

    // Adjust committed stock if delivered qty < requested qty
    setInventory((prevInv) =>
      prevInv.map((inv) => {
        const line = target.items.find((it) => it.itemId === inv.id);
        if (!line) return inv;
        const delivered = deliveredMap[inv.id] ?? line.cantidadSolicitada;
        const diff = delivered - line.cantidadSolicitada;
        return {
          ...inv,
          stockComprometido: Math.max(0, inv.stockComprometido + diff),
        };
      })
    );

    target.items.forEach((it, idx) => {
      const delivered = deliveredMap[it.itemId] ?? it.cantidadSolicitada;
      if (delivered > 0) {
        newMovements.push({
          id: `mov-${Date.now()}-${idx}`,
          tipo: 'salida',
          itemId: it.itemId,
          itemCodigo: it.codigo,
          itemNombre: it.nombre,
          cantidad: delivered,
          motivo: `Despacho ${target.numero}`,
          nota: observaciones || `Entregado a ${target.clienteNombre}`,
          usuario: currentUser?.nombre || 'Sistema',
          fechaHora: now,
        });
      }
    });

    setProformas((prev) =>
      prev.map((p) =>
        p.id === proformaId
          ? {
              ...p,
              retirado: true,
              fechaSalida: now,
              notasSalida: observaciones || undefined,
              items: p.items.map((it) => ({
                ...it,
                cantidadEntregada: deliveredMap[it.itemId] ?? it.cantidadSolicitada,
              })),
            }
          : p
      )
    );

    setMovements((prev) => [...newMovements, ...prev]);
    addToast(
      'exito',
      `Salida registrada · ${target.numero}`,
      'El estado de la proforma se actualizó automáticamente.'
    );
  };

  // Registrar recepción (completes proforma -> "Cumplida" and releases committed stock)
  const handleConfirmRecepcion = (
    proformaId: string,
    itemsDetail: ReceptionItemDetail[],
    notasGenerales: string
  ) => {
    const target = proformas.find((p) => p.id === proformaId);
    if (!target) return;

    const now = new Date().toISOString();
    const hasIssues = itemsDetail.some(
      (it) =>
        it.estado === 'parcial' ||
        it.estado === 'faltante' ||
        it.estado === 'perdido' ||
        it.cantidadRecibida < it.cantidadEntregada
    );

    // Release committed stock and subtract permanently lost units from stockTotal
    setInventory((prevInv) =>
      prevInv.map((inv) => {
        const recLine = itemsDetail.find((d) => d.itemId === inv.id);
        const profLine = target.items.find((it) => it.itemId === inv.id);
        if (!recLine && !profLine) return inv;

        const committedHeld = profLine
          ? profLine.cantidadEntregada > 0
            ? profLine.cantidadEntregada
            : profLine.cantidadSolicitada
          : 0;
        const lostUnits =
          recLine && recLine.estado === 'perdido'
            ? Math.max(0, recLine.cantidadEntregada - recLine.cantidadRecibida)
            : 0;

        return {
          ...inv,
          stockTotal: Math.max(0, inv.stockTotal - lostUnits),
          stockComprometido: Math.max(0, inv.stockComprometido - committedHeld),
        };
      })
    );

    const newMovements: MovementRecord[] = itemsDetail
      .filter((it) => it.cantidadRecibida > 0)
      .map((it, idx) => ({
        id: `mov-rec-${Date.now()}-${idx}`,
        tipo: 'entrada',
        itemId: it.itemId,
        itemCodigo: it.codigo,
        itemNombre: it.nombre,
        cantidad: it.cantidadRecibida,
        motivo: `Recepción ${target.numero}`,
        nota: it.nota || `Estado: ${it.estado}`,
        usuario: currentUser?.nombre || 'Sistema',
        fechaHora: now,
      }));

    const newReception: ReceptionRecord = {
      id: `rec-${Date.now()}`,
      proformaId: target.id,
      proformaNumero: target.numero,
      clienteNombre: target.clienteNombre,
      fechaRecepcion: now,
      usuario: currentUser?.nombre || 'Sistema',
      notasGenerales,
      estadoGeneral: hasIssues ? 'Con novedades' : 'Completa',
      items: itemsDetail,
    };

    setProformas((prev) =>
      prev.map((p) =>
        p.id === proformaId
          ? { ...p, cumplida: true, fechaRecepcion: now }
          : p
      )
    );
    setReceptions((prev) => [newReception, ...prev]);
    setMovements((prev) => [...newMovements, ...prev]);

    addToast(
      hasIssues ? 'aviso' : 'exito',
      `Recepción completada · ${target.numero}`,
      'La proforma quedó marcada como Cumplida y el stock disponible fue liberado.'
    );
  };

  // Registrar pago
  const handleConfirmPago = (
    proformaId: string,
    monto: number,
    metodo: PaymentRecord['metodo'],
    referencia: string
  ) => {
    const now = new Date().toISOString();
    const payment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      fecha: now,
      monto,
      metodo,
      referencia,
      usuario: currentUser?.nombre || 'Sistema',
    };

    setProformas((prev) =>
      prev.map((p) =>
        p.id === proformaId
          ? {
              ...p,
              pagado: Number((p.pagado + monto).toFixed(2)),
              pagos: [...p.pagos, payment],
            }
          : p
      )
    );

    addToast('exito', 'Pago registrado', `Abono aplicado correctamente.`);
  };

  // Users CRUD (Admin only)
  const handleCreateUser = (data: Omit<User, 'id' | 'ultimoAcceso'>) => {
    const created: User = {
      ...data,
      id: `usr-${Date.now()}`,
      ultimoAcceso: new Date().toISOString(),
    };
    setUsers((prev) => [...prev, created]);
    addToast('exito', 'Usuario creado', `${created.nombre} (${created.rol})`);
  };

  const handleUpdateUser = (updated: User) => {
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    if (currentUser?.id === updated.id) {
      setCurrentUser(updated);
    }
    addToast('exito', 'Usuario actualizado', updated.nombre);
  };

  if (!currentUser) {
    return (
      <>
        <LoginView users={users} onLogin={handleLogin} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#EDF0F7] text-[#0F172A]">
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        userRole={currentUser.rol}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          currentUser={currentUser}
          activeSection={activeSection}
          onNewProforma={() => {
            setEditingProforma(null);
            setProformaFormOpen(true);
          }}
          onLogout={handleLogout}
          mobileOpen={mobileMenuOpen}
          onToggleMobile={() => setMobileMenuOpen((v) => !v)}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto no-print">
          {activeSection === 'dashboard' && (
            <DashboardView
              inventory={inventory}
              proformas={proformas}
              movements={movements}
              onNavigate={setActiveSection}
              onOpenPrint={(p) => setPrintingProforma(p)}
            />
          )}

          {activeSection === 'inventario' && (
            <InventarioView
              inventory={inventory}
              onCreateItem={handleCreateInventoryItem}
              onUpdateItem={handleUpdateInventoryItem}
              onDeleteItem={handleDeleteInventoryItem}
            />
          )}

          {activeSection === 'proformas' && (
            <ProformasView
              proformas={proformas}
              onNewProforma={() => {
                setEditingProforma(null);
                setProformaFormOpen(true);
              }}
              onEditProforma={(p) => {
                setEditingProforma(p);
                setProformaFormOpen(true);
              }}
              onPrintProforma={(p) => setPrintingProforma(p)}
              onOpenSalida={(p) => setSalidaProforma(p)}
              onOpenPago={(p) => setPagoProforma(p)}
              onOpenRecepcion={(p) => setRecepcionProforma(p)}
            />
          )}

          {activeSection === 'salidas' && (
            <SalidasView
              proformas={proformas}
              onOpenSalida={(p) => setSalidaProforma(p)}
              onOpenProforma={(p) => setPrintingProforma(p)}
            />
          )}

          {activeSection === 'recepciones' && (
            <RecepcionesView
              proformas={proformas}
              receptions={receptions}
              onOpenRecepcion={(p) => setRecepcionProforma(p)}
              onNotifyExport={(msg) => addToast('exito', msg)}
            />
          )}

          {activeSection === 'pagos' && (
            <PagosView
              proformas={proformas}
              onOpenPago={(p) => setPagoProforma(p)}
              onOpenProforma={(p) => setPrintingProforma(p)}
            />
          )}

          {activeSection === 'movimientos' && (
            <MovimientosView movements={movements} />
          )}

          {activeSection === 'reportes' && (
            <ReportesView
              inventory={inventory}
              proformas={proformas}
              movements={movements}
              receptions={receptions}
              onNotify={(type, title, desc) => addToast(type, title, desc)}
            />
          )}

          {activeSection === 'usuarios' &&
            currentUser.rol === 'administrador' && (
              <UsuariosView
                users={users}
                currentUserId={currentUser.id}
                onCreateUser={handleCreateUser}
                onUpdateUser={handleUpdateUser}
              />
            )}
        </main>
      </div>

      {/* Modales reutilizables */}
      <ProformaFormModal
        isOpen={proformaFormOpen}
        onClose={() => {
          setProformaFormOpen(false);
          setEditingProforma(null);
        }}
        inventory={inventory}
        editingProforma={editingProforma}
        nextProformaNumber={nextProformaNumber}
        onSave={handleSaveProforma}
      />

      <ProformaPrintModal
        isOpen={Boolean(printingProforma)}
        onClose={() => setPrintingProforma(null)}
        proforma={printingProforma}
      />

      <RegistrarSalidaModal
        isOpen={Boolean(salidaProforma)}
        onClose={() => setSalidaProforma(null)}
        proforma={salidaProforma}
        onConfirm={handleConfirmSalida}
      />

      <RegistrarRecepcionModal
        isOpen={Boolean(recepcionProforma)}
        onClose={() => setRecepcionProforma(null)}
        proforma={recepcionProforma}
        onConfirm={handleConfirmRecepcion}
      />

      <RegistrarPagoModal
        isOpen={Boolean(pagoProforma)}
        onClose={() => setPagoProforma(null)}
        proforma={pagoProforma}
        onConfirm={handleConfirmPago}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
