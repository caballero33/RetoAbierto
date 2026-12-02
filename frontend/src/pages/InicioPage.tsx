import { Link } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import type { Rol } from '../types';

const accesosPorRol: Record<Rol, { to: string; titulo: string; detalle: string }[]> = {
  AdminPlataforma: [
    { to: '/admin/universidades', titulo: 'Universidades', detalle: 'Registra instituciones y genera credenciales para sus administradores.' },
    { to: '/admin/empresas', titulo: 'Empresas y habilidades', detalle: 'Supervisa empresas registradas y administra el catálogo de habilidades.' },
  ],
  AdminUniversidad: [
    { to: '/universidad/estudiantes', titulo: 'Estudiantes', detalle: 'Registra estudiantes de tu universidad y gestiona su acceso.' },
    { to: '/becas', titulo: 'Becas', detalle: 'Asigna y valida becas estudiantiles.' },
    { to: '/asignaciones', titulo: 'Asignaciones', detalle: 'Da seguimiento a los proyectos de tus estudiantes.' },
  ],
  AdminEmpresa: [
    { to: '/retos', titulo: 'Retos', detalle: 'Consulta, publica, cierra o revisa matching de candidatos.' },
    { to: '/retos/nuevo', titulo: 'Publicar reto', detalle: 'Crea un nuevo reto con habilidades requeridas.' },
    { to: '/asignaciones', titulo: 'Asignaciones', detalle: 'Gestiona metas, avances, horas y evaluaciones.' },
    { to: '/empresa', titulo: 'Mi empresa', detalle: 'Edita datos de la empresa e invita usuarios evaluadores.' },
  ],
  Evaluador: [
    { to: '/retos', titulo: 'Retos', detalle: 'Revisa postulaciones y recomendaciones de matching.' },
    { to: '/asignaciones', titulo: 'Asignaciones', detalle: 'Define metas, revisa avances y evalúa entregas.' },
    { to: '/empresa', titulo: 'Mi empresa', detalle: 'Consulta la información de tu organización.' },
  ],
  Estudiante: [
    { to: '/retos', titulo: 'Explorar retos', detalle: 'Busca retos abiertos, crea tu equipo y envía postulaciones.' },
    { to: '/postulaciones/mias', titulo: 'Mis postulaciones', detalle: 'Revisa el estado de tus postulaciones o retíralas.' },
    { to: '/asignaciones', titulo: 'Asignaciones', detalle: 'Registra avances en metas y horas trabajadas.' },
    { to: '/mi-perfil', titulo: 'Mi perfil', detalle: 'Actualiza tu carrera, disponibilidad y habilidades.' },
  ],
};

export default function InicioPage() {
  const { sesion } = useAuth();
  const { nombre, rol } = sesion!.usuario;
  const accesos = accesosPorRol[rol] ?? [];

  return (
    <section style={{ display: 'grid', gap: 24 }}>
      <div>
        <h1>Bienvenido, {nombre}</h1>
        <p>Rol activo: <strong>{rol}</strong></p>
      </div>

      <div className="grid">
        {accesos.map((item) => (
          <article key={item.to} className="card" style={{ display: 'grid', gap: 10 }}>
            <h2>{item.titulo}</h2>
            <p>{item.detalle}</p>
            <Link to={item.to} className="btn" style={{ textDecoration: 'none', textAlign: 'center' }}>
              Abrir
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
