import { createContext, useContext, useState, type ReactNode } from 'react';
import { SESSION_KEY } from '../api/client';
import * as authApi from '../api/auth';
import type { LoginResponse } from '../types';

interface Ctx {
  sesion: LoginResponse | null;
  login: (correo: string, password: string) => Promise<LoginResponse>;
  cambiarEmpresa: (empresaId: string) => Promise<void>;
  logout: () => void;
}
const AuthContext = createContext<Ctx>(null!);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<LoginResponse | null>(() => {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s: LoginResponse = JSON.parse(raw);
    return new Date(s.expiraEn) > new Date() ? s : null; // descarta token vencido
  });

  const guardar = (s: LoginResponse) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    setSesion(s);
  };
  const login = async (correo: string, password: string) => {
    const s = await authApi.login(correo, password);
    guardar(s);
    return s;
  };
  const cambiarEmpresa = async (empresaId: string) => guardar(await authApi.cambiarEmpresa(empresaId));
  const logout = () => { localStorage.removeItem(SESSION_KEY); setSesion(null); };

  return (
    <AuthContext.Provider value={{ sesion, login, cambiarEmpresa, logout }}>
      {children}
    </AuthContext.Provider>
  );
}