import { api } from './client';
import type { Pagina } from '../types';
import type { Habilidad } from '../types/retos';
import type {
  CrearUniversidadRequest,
  EmpresaDto,
  Universidad,
  UniversidadCreadaResponse,
} from '../types/plataforma';

export const listarUniversidades = () =>
  api.get<Universidad[]>('/api/universidades').then((r) => r.data);

export const crearUniversidad = (body: CrearUniversidadRequest) =>
  api.post<UniversidadCreadaResponse>('/api/universidades', body).then((r) => r.data);

export const cambiarEstadoUniversidad = (id: string, activa: boolean) =>
  api.patch<void>(`/api/universidades/${id}/estado`, { activa });

export const listarEmpresasAdmin = (pagina = 1, tamano = 20) =>
  api
    .get<Pagina<EmpresaDto>>('/api/admin/empresas', { params: { pagina, tamano } })
    .then((r) => r.data);

export const cambiarEstadoEmpresaAdmin = (id: string, activa: boolean) =>
  api.patch<void>(`/api/admin/empresas/${id}/estado`, { activa });

export const crearHabilidad = (nombre: string) =>
  api.post<Habilidad>('/api/habilidades', { nombre }).then((r) => r.data);
