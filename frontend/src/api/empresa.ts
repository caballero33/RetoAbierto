import { api } from './client';
import type {
  ActualizarEmpresaRequest,
  CrearUsuarioEmpresaRequest,
  EmpresaDto,
  RolDto,
  UsuarioCreadoResponse,
  UsuarioEmpresaDto,
} from '../types/plataforma';

export const obtenerMiEmpresa = () =>
  api.get<EmpresaDto>('/api/empresa').then((r) => r.data);

export const actualizarMiEmpresa = (body: ActualizarEmpresaRequest) =>
  api.put<EmpresaDto>('/api/empresa', body).then((r) => r.data);

export const listarUsuariosEmpresa = () =>
  api.get<UsuarioEmpresaDto[]>('/api/empresa/usuarios').then((r) => r.data);

export const crearUsuarioEmpresa = (body: CrearUsuarioEmpresaRequest) =>
  api.post<UsuarioCreadoResponse>('/api/empresa/usuarios', body).then((r) => r.data);

export const actualizarUsuarioEmpresa = (
  usuarioId: string,
  body: { rolId?: string; activo?: boolean }
) => api.patch<void>(`/api/empresa/usuarios/${usuarioId}`, body);

export const listarRoles = () =>
  api.get<RolDto[]>('/api/roles').then((r) => r.data);
