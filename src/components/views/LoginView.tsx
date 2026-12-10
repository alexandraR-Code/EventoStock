import React, { useState } from 'react';
import { Lock, User as UserIcon, AlertCircle } from 'lucide-react';
import { User } from '../../types';
import { Logo } from '../ui/Logo';

interface LoginViewProps {
  users: User[];
  onLogin: (user: User) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ users, onLogin }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const found = users.find(
      (u) =>
        u.username.toLowerCase() === username.trim().toLowerCase() &&
        u.password === password
    );

    if (!found) {
      setError('Usuario o contraseña incorrectos.');
      return;
    }

    if (!found.activo) {
      setError('Este usuario se encuentra inactivo. Contacta al administrador.');
      return;
    }

    onLogin(found);
  };

  const quickLogin = (demoUsername: string) => {
    const found = users.find((u) => u.username === demoUsername && u.activo);
    if (found) {
      setUsername(found.username);
      setPassword(found.password);
      setError('');
    }
  };

  return (
    <div className="min-h-screen bg-[#EDF0F7] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white border border-[#C7D2FE] rounded-lg shadow-sm overflow-hidden">
        <div className="bg-[#1E1B4B] px-6 py-6 text-white flex flex-col items-center text-center">
          <Logo variant="light" size="lg" />
          <p className="mt-2 text-xs text-indigo-200">
            Control interno de inventario, proformas y entregas para eventos.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-[6px] bg-[#FEE2E2] text-[#DC2626] text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="login-username"
              className="block text-xs font-medium text-[#0F172A] mb-1"
            >
              Usuario
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ej. admin u operador"
                required
                className="w-full pl-9 pr-3 py-2 text-sm border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-[#0F172A] mb-1"
            >
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-9 pr-3 py-2 text-sm border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-[6px] bg-[#1E1B4B] hover:bg-[#312E81] text-white text-sm font-semibold transition-colors"
          >
            Ingresar al panel
          </button>

          <div className="pt-3 border-t border-[#E2E8F0]">
            <p className="text-[11px] font-medium text-[#64748B] mb-2">
              Accesos de demostración (contraseña: 123):
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => quickLogin('admin')}
                className="px-3 py-2 rounded-[6px] border border-[#C7D2FE] hover:border-[#4F46E5] hover:bg-[#EEF2FF]/50 text-left transition-colors"
              >
                <span className="block text-xs font-semibold text-[#1E1B4B]">
                  Administrador
                </span>
                <span className="block text-[11px] text-[#64748B]">
                  Usuario: admin
                </span>
              </button>
              <button
                type="button"
                onClick={() => quickLogin('operador')}
                className="px-3 py-2 rounded-[6px] border border-[#C7D2FE] hover:border-[#4F46E5] hover:bg-[#EEF2FF]/50 text-left transition-colors"
              >
                <span className="block text-xs font-semibold text-[#1E1B4B]">
                  Operador
                </span>
                <span className="block text-[11px] text-[#64748B]">
                  Usuario: operador
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
