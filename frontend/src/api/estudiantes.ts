import { api } from './client';
import type { Pagina } from '../types';
import type {
  ActualizarHabilidadesEstudianteRequest,
  ActualizarPerfilRequest,
  BecaDto,
  BecaEstado,
  CrearBecaRequest,
  EstudianteCreadoResponse,
  EstudianteResumen,
  PerfilEstudiante,
  RegistrarEstudianteRequest,
} from '../types/plataforma';

export const registrarEstudiante = (body: RegistrarEstudianteRequest) =>
  api.post<EstudianteCreadoResponse>('/api/estudiantes', body).then((r) => r.data);

export const listarEstudiantes = (params?: {
  activo?: boolean;
  q?: string;
  pagina?: number;
  tamano?: number;
}) =>
  api.get<Pagina<EstudianteResumen>>('/api/estudiantes', { params }).then((r) => r.data);

export const cambiarEstadoEstudiante = (id: string, activo: boolean) =>
  api.patch<void>(`/api/estudiantes/${id}/estado`, { activo });

export const obtenerMiPerfil = () =>
  api.get<PerfilEstudiante>('/api/estudiantes/me').then((r) => r.data);

export const actualizarMiPerfil = (body: ActualizarPerfilRequest) =>
  api.put<PerfilEstudiante>('/api/estudiantes/me', body).then((r) => r.data);

export const actualizarMisHabilidades = (body: ActualizarHabilidadesEstudianteRequest) =>
  api.put<PerfilEstudiante>('/api/estudiantes/me/habilidades', body).then((r) => r.data);

export const listarBecas = () =>
  api.get<BecaDto[]>('/api/becas').then((r) => r.data);

export const crearBeca = (body: CrearBecaRequest) =>
  api.post<BecaDto>('/api/becas', body).then((r) => r.data);

export const cambiarEstadoBeca = (id: string, estado: BecaEstado) =>
  api.patch<void>(`/api/becas/${id}/estado`, { estado });
