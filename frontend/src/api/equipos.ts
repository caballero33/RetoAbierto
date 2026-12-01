
import { api } from './client';
import type { Equipo, CrearEquipoRequest } from '../types/retos';

// Crear un equipo para un reto.
export const crearEquipo = (retoId: string, nombre: string) => {
  const body: CrearEquipoRequest = { nombre };

  return api
    .post<Equipo>('/api/retos/' + retoId + '/equipos', body)
    .then((r) => r.data);
};

// Consultar un equipo por su identificador.
export const obtenerEquipo = (id: string) =>
  api
    .get<Equipo>('/api/equipos/' + id)
    .then((r) => r.data);
/* 
    ¿Qué hace?
- crearEquipo: envía el nombre del equipo y el identificador del reto al backend.
- obtenerEquipo: consulta los detalles de un equipo, incluidos sus integrantes. */