import { createContext, useContext } from 'react';
import type { LoginResponse } from '../types';

export interface AuthContextValue {
  sesion: LoginResponse | null;
  login: (correo: string, password: string) => Promise<LoginResponse>;
  cambiarEmpresa: (empresaId: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue>(null!);

export const useAuth = () => useContext(AuthContext);
