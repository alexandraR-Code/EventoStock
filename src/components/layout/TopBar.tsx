import React from 'react';
import { LogOut, Menu, Plus, X } from 'lucide-react';
import { NavSection, User } from '../../types';
import { Logo } from '../ui/Logo';

interface TopBarProps {
  currentUser: User;
  activeSection: NavSection;
  onNewProforma: () => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onToggleMobile: () => void;
}

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard general',
  inventario: 'Inventario de alquiler',
  proformas: 'Proformas y reservas',
  salidas: 'Control de salidas',
  recepciones: 'Historial de recepciones',
  pagos: 'Pagos y saldos',
  movimientos: 'Movimientos y auditoría',
  reportes: 'Reportes y respaldo',
  usuarios: 'Usuarios y roles',
};

export const TopBar: React.FC<TopBarProps> = ({
  currentUser,
  activeSection,
  onNewProforma,
  onLogout,
  mobileOpen,
  onToggleMobile,
}) => {
  return (
    <header className="bg-white border-b border-[#E2E8F0] px-4 sm:px-6 py-3 flex items-center justify-between gap-4 no-print">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobile}
          aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
          className="lg:hidden p-2 rounded-[6px] border border-[#C7D2FE] text-[#1E1B4B] hover:bg-[#F8FAFC]"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>

        <div className="lg:hidden">
          <Logo variant="dark" size="sm" />
        </div>

        <h1 className="hidden lg:block text-lg font-bold text-[#1E1B4B] truncate">
          {SECTION_TITLES[activeSection]}
        </h1>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onNewProforma}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>Nueva proforma</span>
        </button>

        <div className="hidden sm:flex flex-col items-end leading-tight pl-2 border-l border-[#E2E8F0]">
          <span className="text-xs font-semibold text-[#0F172A] whitespace-nowrap">
            {currentUser.nombre}
          </span>
          <span className="text-[11px] text-[#64748B] capitalize whitespace-nowrap">
            {currentUser.rol}
          </span>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#C7D2FE] text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
        >
          <LogOut className="w-3.5 h-3.5 text-[#64748B]" />
          <span className="hidden sm:inline">Salir</span>
        </button>
      </div>
    </header>
  );
};
