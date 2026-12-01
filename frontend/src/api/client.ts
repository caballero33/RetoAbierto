import axios from 'axios';

export const SESSION_KEY = 'ra_session';
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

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
export function mensajeError(e: any): string {
  return e?.response?.data?.detail ?? e?.response?.data?.title ?? 'No se pudo conectar con el servidor';
}