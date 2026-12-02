export interface RegistroEmpresaRequest {
  empresaNombre: string;
  empresaDescripcion?: string;
  empresaCorreo: string;
  adminNombre: string;
  adminCorreo: string;
  password: string;
}

export interface RegistroEmpresaResponse {
  empresaId: string;
  usuarioId: string;
}

export interface Universidad {
  id: string;
  nombre: string;
  correo: string;
  activa: boolean;
}

export interface CrearUniversidadRequest {
  nombre: string;
  correo: string;
  adminNombre: string;
  adminCorreo: string;
}

export interface UniversidadCreadaResponse {
  id: string;
  adminUsuarioId: string;
  passwordTemporal: string;
}

export interface EmpresaDto {
  id: string;
  nombre: string;
  descripcion?: string;
  correo: string;
  activa: boolean;
  fechaRegistro: string;
}

export interface ActualizarEmpresaRequest {
  nombre: string;
  descripcion?: string;
  correo: string;
}

export interface UsuarioEmpresaDto {
  usuarioId: string;
  nombre: string;
  correo: string;
  rol: string;
  activo: boolean;
  fechaIngreso: string;
}

export interface CrearUsuarioEmpresaRequest {
  nombre: string;
  correo: string;
  rolId: string;
}

export interface UsuarioCreadoResponse {
  usuarioId: string;
  passwordTemporal: string;
}

export interface RolDto {
  id: string;
  nombre: string;
  descripcion?: string;
}

export interface EstudianteResumen {
  id: string;
  nombre: string;
  correo: string;
  carrera: string;
  activo: boolean;
}

export interface RegistrarEstudianteRequest {
  nombre: string;
  correo: string;
  carrera: string;
  disponibilidadHoras: number;
  experiencia?: string;
}

export interface EstudianteCreadoResponse {
  estudianteId: string;
  usuarioId: string;
  passwordTemporal: string;
}

export interface HabilidadEstudianteDto {
  habilidadId: string;
  nombre: string;
  nivel: number;
}

export interface PerfilEstudiante {
  id: string;
  nombre: string;
  correo: string;
  universidad: string;
  carrera: string;
  disponibilidadHoras: number;
  experiencia?: string;
  activo: boolean;
  habilidades: HabilidadEstudianteDto[];
}

export interface ActualizarPerfilRequest {
  carrera: string;
  disponibilidadHoras: number;
  experiencia?: string;
}

export interface ActualizarHabilidadesEstudianteRequest {
  habilidades: { habilidadId: string; nivel: number }[];
}

export type BecaEstado = 'Pendiente' | 'Validada' | 'Rechazada' | 'Finalizada';

export interface BecaDto {
  id: string;
  estudianteId: string;
  fechaInicio: string;
  fechaFin: string;
  estado: BecaEstado;
  validadaPor?: string;
  fechaValidacion?: string;
}

export interface CrearBecaRequest {
  estudianteId: string;
  fechaInicio: string;
  fechaFin: string;
}

export type AsignacionEstado = 'EnCurso' | 'Completada' | 'Cancelada';

export interface IntegranteAsignacionDto {
  estudianteId: string;
  nombre: string;
  carrera: string;
  esLider: boolean;
}

export interface AsignacionDto {
  id: string;
  postulacionId: string;
  retoId: string;
  retoTitulo: string;
  empresaNombre?: string;
  retoDescripcion?: string;
  retoEntregables?: string;
  horasEstimadas?: number;
  equipoNombre: string;
  propuesta?: string;
  fechaInicio: string;
  fechaFin: string;
  estado: AsignacionEstado;
  horasRegistradas: number;
  totalMetas?: number;
  metasCumplidas?: number;
  integrantes?: IntegranteAsignacionDto[];
}

export interface CrearAsignacionRequest {
  fechaInicio: string;
  fechaFin: string;
}

export type MetaEstado = 'Pendiente' | 'EnProgreso' | 'Cumplida';

export interface MetaDto {
  id: string;
  asignacionId: string;
  titulo: string;
  descripcion?: string;
  fechaLimite: string;
  estado: MetaEstado;
}

export interface CrearMetaRequest {
  titulo: string;
  descripcion?: string;
  fechaLimite: string;
}

export interface AvanceDto {
  id: string;
  metaId: string;
  estudianteId: string;
  estudianteNombre: string;
  descripcion: string;
  evidenciaUrl?: string;
  fechaRegistro: string;
}

export interface RegistrarAvanceRequest {
  descripcion: string;
  evidenciaUrl?: string;
}

export interface RegistroHorasDto {
  id: string;
  estudianteId: string;
  estudianteNombre: string;
  fecha: string;
  horas: number;
  descripcion?: string;
}

export interface RegistrarHorasRequest {
  fecha: string;
  horas: number;
  descripcion?: string;
}

export interface EvaluacionDto {
  id: string;
  asignacionId: string;
  evaluadoPor: string;
  calificacion: number;
  comentarios?: string;
  fechaEvaluacion: string;
}

export interface CrearEvaluacionRequest {
  calificacion: number;
  comentarios?: string;
}

export interface RecomendacionDto {
  estudianteId: string;
  nombre: string;
  carrera: string;
  puntajeTotal: number;
  desglose: {
    habilidades: {
      puntaje: number;
      peso: number;
      detalle: {
        habilidad: string;
        nivelRequerido: number;
        nivelEstudiante: number;
        cumplimiento: number;
      }[];
    };
    disponibilidad: {
      puntaje: number;
      peso: number;
      horasDisponibles: number;
      horasRequeridas: number;
    };
    experiencia: {
      puntaje: number;
      peso: number;
      coincidencias: string[];
    };
  };
}
