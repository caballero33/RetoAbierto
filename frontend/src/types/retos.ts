
// Estados que puede tener un reto.
export type RetoEstado =
  | 'Borrador'
  | 'Abierto'
  | 'EnCurso'
  | 'Cerrado'
  | 'Cancelado';

// Estados que puede tener una postulación.
export type PostulacionEstado =
  | 'Enviada'
  | 'EnRevision'
  | 'Aceptada'
  | 'Rechazada'
  | 'Retirada';

// Habilidad requerida al crear un reto.
export interface HabilidadRequerida {
  habilidadId: string;
  nivelRequerido: number;
}

// Habilidad asociada a un reto con su nombre.
export interface HabilidadReto {
  habilidadId: string;
  nombre: string;
  nivelRequerido: number;
}

// Información resumida de un reto.
export interface RetoResumen {
  id: string;
  titulo: string;
  empresaNombre: string;
  estado: RetoEstado;
  fechaLimite: string;
  maxIntegrantes: number;
}

// Información completa de un reto.
export interface Reto extends RetoResumen {
  descripcion: string;
  entregables: string;
  horasEstimadas: number;
  fechaCreacion: string;
  habilidades: HabilidadReto[];
}

// Datos necesarios para crear un reto.
export interface CrearRetoRequest {
  titulo: string;
  descripcion: string;
  entregables: string;
  maxIntegrantes: number;
  horasEstimadas: number;
  fechaLimite: string;
  habilidades: HabilidadRequerida[];
}

// Datos necesarios para actualizar un reto.
export interface ActualizarRetoRequest {
  titulo: string;
  descripcion: string;
  entregables: string;
  maxIntegrantes: number;
  horasEstimadas: number;
  fechaLimite: string;
}

// Datos para cambiar el estado de un reto.
export interface CambiarEstadoRetoRequest {
  estado: RetoEstado;
}

// Habilidad disponible en el catálogo.
export interface Habilidad {
  id: string;
  nombre: string;
}

// Información de un integrante de equipo.
export interface Integrante {
  estudianteId: string;
  nombre: string;
  carrera: string;
  esLider: boolean;
  fechaIngreso: string;
}

// Información de un equipo.
export interface Equipo {
  id: string;
  retoId: string;
  nombre: string;
  estado: string;
  integrantes: Integrante[];
}

// Datos necesarios para crear un equipo.
export interface CrearEquipoRequest {
  nombre: string;
}

// Información resumida de un equipo.
export interface EquipoResumen {
  id: string;
  nombre: string;
}

// Información de una postulación.
export interface Postulacion {
  id: string;
  retoId: string;
  retoTitulo: string;
  equipo: EquipoResumen;
  propuesta: string;
  estado: PostulacionEstado;
  fechaPostulacion: string;
}

// Datos necesarios para crear una postulación.
export interface CrearPostulacionRequest {
  equipoId: string;
  propuesta: string;
}

// Datos para cambiar el estado de una postulación.
export interface CambiarEstadoPostulacionRequest {
  estado: PostulacionEstado;
}
