import axios from 'axios';

export const SESSION_KEY = 'ra_session';
export const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL ?? 'http://localhost:5000').replace(/\/+$/, ''),
});

// Adjunta el JWT en cada petición
api.interceptors.request.use((cfg) => {
  const raw = localStorage.getItem(SESSION_KEY);
  if (raw) cfg.headers.Authorization = 'Bearer ' + JSON.parse(raw).token;
  return cfg;
});

// 401 = token inexistente, inválido o vencido (documento, sección 3.3)
api.interceptors.response.use(
  (r) => r,
  (err) => {
    const url: string = err.config?.url ?? '';
    if (err.response?.status === 401 && !url.includes('/auth/login')) {
      localStorage.removeItem(SESSION_KEY);
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// El backend responde errores como { status, title, detail, errors }
export function mensajeError(e: unknown): string {
  if (axios.isAxiosError<{ detail?: string; title?: string; errors?: Record<string, string[]> }>(e)) {
    const errores = e.response?.data?.errors;
    if (errores) {
      const lista = Object.values(errores).flat().filter(Boolean);
      if (lista.length > 0) return lista.join(' · ');
    }
    return e.response?.data?.detail ?? e.response?.data?.title ?? 'No se pudo conectar con el servidor';
  }
  return 'No se pudo conectar con el servidor';
}