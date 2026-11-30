import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function AppLayout() {
  const { sesion, logout, cambiarEmpresa } = useAuth();
  const navigate = useNavigate();
  const { rol, nombre } = sesion!.usuario;

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">Reto<b>Abierto</b></div>
        <NavLink to="/" end>Inicio</NavLink>
        {['Estudiante', 'AdminEmpresa', 'Evaluador'].includes(rol) && <NavLink to="/retos" end>Retos</NavLink>}
        {rol === 'AdminEmpresa' && <NavLink to="/retos/nuevo">Publicar reto</NavLink>}
        {rol === 'Estudiante' && <NavLink to="/postulaciones/mias">Mis postulaciones</NavLink>}

        {sesion!.empresas.length > 1 && (
          <select className="input" value={sesion!.usuario.empresaId ?? ''}
                  onChange={(e) => cambiarEmpresa(e.target.value)}>
            {sesion!.empresas.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
          </select>
        )}

        <div className="user">
          {nombre} · {rol}<br />
          <a href="#" onClick={(e) => { e.preventDefault(); logout(); navigate('/login'); }}>Cerrar sesión</a>
        </div>
      </aside>
      <main className="content"><Outlet /></main>
    </div>
  );
}