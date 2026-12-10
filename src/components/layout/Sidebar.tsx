import React from 'react';
import {
  LayoutDashboard,
  Boxes,
  FileText,
  Truck,
  ClipboardCheck,
  CreditCard,
  History,
  BarChart3,
  Users,
} from 'lucide-react';
import { NavSection, UserRole } from '../../types';
import { Logo } from '../ui/Logo';

interface SidebarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  userRole: UserRole;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
  { id: 'inventario', label: 'Inventario', icon: <Boxes className="w-4 h-4 shrink-0" /> },
  { id: 'proformas', label: 'Proformas', icon: <FileText className="w-4 h-4 shrink-0" /> },
  { id: 'salidas', label: 'Salidas', icon: <Truck className="w-4 h-4 shrink-0" /> },
  { id: 'recepciones', label: 'Recepciones', icon: <ClipboardCheck className="w-4 h-4 shrink-0" /> },
  { id: 'pagos', label: 'Pagos', icon: <CreditCard className="w-4 h-4 shrink-0" /> },
  { id: 'movimientos', label: 'Movimientos', icon: <History className="w-4 h-4 shrink-0" /> },
  { id: 'reportes', label: 'Reportes', icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
  { id: 'usuarios', label: 'Usuarios', icon: <Users className="w-4 h-4 shrink-0" />, adminOnly: true },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onNavigate,
  userRole,
  mobileOpen,
  onCloseMobile,
}) => {
  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || userRole === 'administrador'
  );

  const handleSelect = (id: NavSection) => {
    onNavigate(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 bg-[#1E1B4B] text-white min-h-screen border-r border-indigo-950 no-print">
        <div className="px-4 py-4 border-b border-white/10">
          <Logo variant="light" size="md" />
        </div>

        <nav className="flex-1 px-2.5 py-3 space-y-1" aria-label="Menú principal">
          {visibleItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] border-0 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#F59E0B] text-[#0F172A] font-semibold'
                    : 'text-indigo-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-4 py-3 border-t border-white/10 text-[11px] text-indigo-300">
          Panel interno · Datos de demostración
        </div>
      </aside>

      {/* Mobile collapsible dropdown menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#1E1B4B] text-white border-b border-indigo-950 px-3 py-2.5 no-print">
          <nav className="grid grid-cols-2 sm:grid-cols-3 gap-1.5" aria-label="Menú móvil">
            {visibleItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-[6px] border-0 text-xs font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#F59E0B] text-[#0F172A] font-semibold'
                      : 'text-indigo-100 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </>
  );
};
