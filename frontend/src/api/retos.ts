
import { api } from './client';

import type { Pagina } from '../types';

import type {
  Reto,
  RetoResumen,
  RetoEstado,
  Habilidad,
  CrearRetoRequest,
  ActualizarRetoRequest,
  CambiarEstadoRetoRequest,
} from '../types/retos';

// Filtros disponibles para consultar los retos.
export interface FiltrosRetos {
  estado?: string;
  habilidadId?: string;
  q?: string;
  pagina?: number;
  tamano?: number;
}

// Obtener el listado de retos con filtros y paginación.
export const listarRetos = (params: FiltrosRetos) =>
  api
    .get<Pagina<RetoResumen>>('/api/retos', { params })
    .then((r) => r.data);

// Obtener los detalles de un reto específico.
export const obtenerReto = (id: string) =>
  api
    .get<Reto>('/api/retos/' + id)
    .then((r) => r.data);

// Crear un nuevo reto.
export const crearReto = (body: CrearRetoRequest) =>
  api
    .post<Reto>('/api/retos', body)
    .then((r) => r.data);

// Actualizar la información de un reto.
export const actualizarReto = (
  id: string,
  body: ActualizarRetoRequest
) =>
  api
    .put<Reto>('/api/retos/' + id, body)
    .then((r) => r.data);

// Cambiar el estado de un reto.
export const cambiarEstadoReto = (
  id: string,
  estado: RetoEstado
) => {
  const body: CambiarEstadoRetoRequest = { estado };

  return api.patch<void>('/api/retos/' + id + '/estado', body);
};

// Consultar el catálogo de habilidades.
export const listarHabilidades = (q?: string) =>
  api
    .get<Habilidad[]>('/api/habilidades', { params: { q } })
    .then((r) => r.data);
