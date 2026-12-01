import { api } from './client';
import type { LoginResponse } from '../types';

export const login = (correo: string, password: string) =>
  api.post<LoginResponse>('/api/auth/login', { correo, password }).then((r) => r.data);

export const cambiarEmpresa = (empresaId: string) =>
  api.post<LoginResponse>('/api/auth/cambiarempresa', { empresaId }).then((r) => r.data);

export const cambiarPassword = (passwordActual: string, passwordNueva: string, confirmacion: string) =>
  api.post('/api/auth/cambiarpassword', { passwordActual, passwordNueva, confirmacion });