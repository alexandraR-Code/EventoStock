import React, { useState } from 'react';
import { Pencil, Plus, ShieldCheck, UserCheck } from 'lucide-react';
import { User, UserRole } from '../../types';
import { formatDateTimeWithSeconds } from '../../utils/formatters';
import { DataTable, TableColumn } from '../ui/DataTable';
import { Modal } from '../ui/Modal';

interface UsuariosViewProps {
  users: User[];
  currentUserId: string;
  onCreateUser: (user: Omit<User, 'id' | 'ultimoAcceso'>) => void;
  onUpdateUser: (user: User) => void;
}

export const UsuariosView: React.FC<UsuariosViewProps> = ({
  users,
  currentUserId,
  onCreateUser,
  onUpdateUser,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);

  const [nombre, setNombre] = useState('');
  const [username, setUsername] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('123');
  const [rol, setRol] = useState<UserRole>('operador');
  const [activo, setActivo] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setNombre('');
    setUsername('');
    setCorreo('');
    setPassword('123');
    setRol('operador');
    setActivo(true);
    setModalOpen(true);
  };

  const openEdit = (user: User) => {
    setEditing(user);
    setNombre(user.nombre);
    setUsername(user.username);
    setCorreo(user.correo);
    setPassword(user.password);
    setRol(user.rol);
    setActivo(user.activo);
    setModalOpen(true);
  };

  const duplicateUsername = users.some(
    (u) =>
      u.username.toLowerCase() === username.trim().toLowerCase() &&
      (!editing || u.id !== editing.id)
  );

  const canSave =
    nombre.trim().length > 0 &&
    username.trim().length > 0 &&
    !duplicateUsername;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;

    if (editing) {
      onUpdateUser({
        ...editing,
        nombre: nombre.trim(),
        username: username.trim().toLowerCase(),
        correo: correo.trim(),
        password: password || editing.password,
        rol,
        activo,
      });
    } else {
      onCreateUser({
        nombre: nombre.trim(),
        username: username.trim().toLowerCase(),
        correo: correo.trim(),
        password: password || '123',
        rol,
        activo,
      });
    }
    setModalOpen(false);
  };

  const columns: TableColumn<User>[] = [
    {
      key: 'nombre',
      header: 'Nombre',
      render: (row) => (
        <div>
          <span className="font-medium text-[#0F172A] block">
            {row.nombre}
            {row.id === currentUserId ? ' (Tú)' : ''}
          </span>
          <span className="text-[11px] text-[#64748B]">{row.correo}</span>
        </div>
      ),
    },
    {
      key: 'username',
      header: 'Usuario',
      render: (row) => (
        <span className="font-mono text-xs text-[#1E1B4B]">{row.username}</span>
      ),
    },
    {
      key: 'rol',
      header: 'Rol',
      render: (row) =>
        row.rol === 'administrador' ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#EEF2FF] text-[#4F46E5] text-xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Administrador</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#F1F5F9] text-[#0F172A] text-xs font-medium">
            <UserCheck className="w-3.5 h-3.5 text-[#64748B]" />
            <span>Operador</span>
          </span>
        ),
    },
    {
      key: 'activo',
      header: 'Estado',
      render: (row) => (
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-[6px] text-xs font-medium ${
            row.activo
              ? 'bg-[#DCFCE7] text-[#15803D]'
              : 'bg-[#FEE2E2] text-[#DC2626]'
          }`}
        >
          {row.activo ? 'Activo' : 'Inactivo'}
        </span>
      ),
    },
    {
      key: 'ultimoAcceso',
      header: 'Último acceso',
      render: (row) => (
        <span className="text-xs text-[#64748B] tabular-nums">
          {formatDateTimeWithSeconds(row.ultimoAcceso)}
        </span>
      ),
    },
    {
      key: 'acciones',
      header: 'Acciones',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={() => openEdit(row)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-xs font-medium text-[#4F46E5] hover:bg-[#EEF2FF]"
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>Editar</span>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="card-lift bg-white border border-[#E2E8F0] rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#1E1B4B]">
            Control de acceso y roles del equipo
          </h2>
          <p className="text-xs text-[#64748B]">
            Módulo exclusivo para administradores. Gestiona operadores y permisos.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[#1E1B4B] hover:bg-[#312E81] text-white text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo usuario</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        data={users}
        keyExtractor={(row) => row.id}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Editar usuario · ${editing.username}` : 'Nuevo usuario'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
                Nombre completo *
              </label>
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
                Nombre de usuario *
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={`w-full px-3 py-1.5 text-xs font-mono border rounded-[6px] focus:outline-none ${
                  duplicateUsername
                    ? 'border-[#DC2626] bg-[#FEE2E2]/40'
                    : 'border-[#E2E8F0] focus:border-[#4F46E5]'
                }`}
              />
              {duplicateUsername && (
                <p className="mt-1 text-[11px] text-[#DC2626]">
                  Usuario ya registrado.
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
                Correo electrónico
              </label>
              <input
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
                Contraseña (prototipo)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
                Rol
              </label>
              <select
                value={rol}
                onChange={(e) => setRol(e.target.value as UserRole)}
                className="w-full px-3 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5]"
              >
                <option value="operador">Operador</option>
                <option value="administrador">Administrador</option>
              </select>
            </div>

            <div className="flex items-end pb-1">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0F172A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={activo}
                  onChange={(e) => setActivo(e.target.checked)}
                  className="rounded border-[#E2E8F0] text-[#4F46E5] focus:ring-[#4F46E5]"
                />
                <span>Usuario activo</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-3.5 py-2 rounded-[6px] border border-[#C7D2FE] text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="px-4 py-2 rounded-[6px] bg-[#1E1B4B] hover:bg-[#312E81] disabled:bg-slate-300 text-white text-xs font-semibold"
            >
              {editing ? 'Guardar cambios' : 'Crear usuario'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
