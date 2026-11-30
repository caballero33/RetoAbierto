import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import type { Rol } from '../types';

export default function ProtectedRoute({ roles }: { roles?: Rol[] }) {
  const { sesion } = useAuth();
  const { pathname } = useLocation();

  if (!sesion) return <Navigate to="/login" replace />;
  if (sesion.debeCambiarPassword && pathname !== '/cambiar-password')
    return <Navigate to="/cambiar-password" replace />;
  if (roles && !roles.includes(sesion.usuario.rol)) return <Navigate to="/403" replace />;
  return <Outlet />;
}