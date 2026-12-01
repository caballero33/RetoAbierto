
import { api } from './client';
import type {
  Postulacion,
  PostulacionEstado,
  CrearPostulacionRequest,
  CambiarEstadoPostulacionRequest,
} from '../types/retos';

// Crear una postulación para un reto.
export const crearPostulacion = (
  retoId: string,
  body: CrearPostulacionRequest
) =>
  api
    .post<Postulacion>('/api/retos/' + retoId + '/postulaciones', body)
    .then((r) => r.data);

// Listar las postulaciones recibidas para un reto.
export const listarPostulacionesPorReto = (
  retoId: string,
  estado?: PostulacionEstado
) =>
  api
    .get<Postulacion[]>('/api/retos/' + retoId + '/postulaciones', {
      params: { estado },
    })
    .then((r) => r.data);

// Listar las postulaciones del estudiante autenticado.
export const listarMisPostulaciones = () =>
  api
    .get<Postulacion[]>('/api/postulaciones/mias')
    .then((r) => r.data);

// Cambiar el estado de una postulación.
export const cambiarEstadoPostulacion = (
  id: string,
  estado: PostulacionEstado
) => {
  const body: CambiarEstadoPostulacionRequest = { estado };

  return api.patch<void>('/api/postulaciones/' + id + '/estado', body);
};

// Retirar una postulación.
export const retirarPostulacion = (id: string) =>
  api.patch<void>('/api/postulaciones/' + id + '/retirar');

