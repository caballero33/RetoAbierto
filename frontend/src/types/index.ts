export type Rol = 'AdminPlataforma' | 'AdminEmpresa' | 'Evaluador' | 'AdminUniversidad' | 'Estudiante';

export interface Usuario {
  id: string; nombre: string; rol: Rol;
  empresaId: string | null; universidadId: string | null; estudianteId: string | null;
}
export interface LoginResponse {
  token: string; expiraEn: string; debeCambiarPassword: boolean;
  usuario: Usuario; empresas: { id: string; nombre: string }[];
}
export interface Pagina<T> { items: T[]; pagina: number; tamano: number; total: number }