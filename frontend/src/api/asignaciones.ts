import { api } from './client';
import type {
  AsignacionDto,
  AsignacionEstado,
  AvanceDto,
  CrearAsignacionRequest,
  CrearEvaluacionRequest,
  CrearMetaRequest,
  EvaluacionDto,
  MetaDto,
  MetaEstado,
  RegistrarAvanceRequest,
  RegistrarHorasRequest,
  RegistroHorasDto,
} from '../types/plataforma';

export const crearAsignacion = (postulacionId: string, body: CrearAsignacionRequest) =>
  api.post<AsignacionDto>(`/api/postulaciones/${postulacionId}/asignacion`, body).then((r) => r.data);

export const listarAsignaciones = (estado?: AsignacionEstado) =>
  api.get<AsignacionDto[]>('/api/asignaciones', { params: { estado } }).then((r) => r.data);

export const obtenerAsignacion = (id: string) =>
  api.get<AsignacionDto>(`/api/asignaciones/${id}`).then((r) => r.data);

export const cambiarEstadoAsignacion = (id: string, estado: AsignacionEstado) =>
  api.patch<void>(`/api/asignaciones/${id}/estado`, { estado });

export const listarMetas = (asignacionId: string) =>
  api.get<MetaDto[]>(`/api/asignaciones/${asignacionId}/metas`).then((r) => r.data);

export const crearMeta = (asignacionId: string, body: CrearMetaRequest) =>
  api.post<MetaDto>(`/api/asignaciones/${asignacionId}/metas`, body).then((r) => r.data);

export const cambiarEstadoMeta = (metaId: string, estado: MetaEstado) =>
  api.patch<void>(`/api/metas/${metaId}/estado`, { estado });

export const listarAvances = (metaId: string) =>
  api.get<AvanceDto[]>(`/api/metas/${metaId}/avances`).then((r) => r.data);

export const registrarAvance = (metaId: string, body: RegistrarAvanceRequest) =>
  api.post<AvanceDto>(`/api/metas/${metaId}/avances`, body).then((r) => r.data);

export const listarHoras = (asignacionId: string) =>
  api.get<RegistroHorasDto[]>(`/api/asignaciones/${asignacionId}/horas`).then((r) => r.data);

export const registrarHoras = (asignacionId: string, body: RegistrarHorasRequest) =>
  api.post<RegistroHorasDto>(`/api/asignaciones/${asignacionId}/horas`, body).then((r) => r.data);

export const listarEvaluaciones = (asignacionId: string) =>
  api.get<EvaluacionDto[]>(`/api/asignaciones/${asignacionId}/evaluaciones`).then((r) => r.data);

export const crearEvaluacion = (asignacionId: string, body: CrearEvaluacionRequest) =>
  api.post<EvaluacionDto>(`/api/asignaciones/${asignacionId}/evaluaciones`, body).then((r) => r.data);
