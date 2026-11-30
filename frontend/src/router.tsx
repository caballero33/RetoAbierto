import { createBrowserRouter, Navigate } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute';
import { useAuth } from './auth/AuthContext';
import AppLayout from './components/AppLayout';
import LoginPage from './pages/auth/LoginPage';
import CambiarPasswordPage from './pages/auth/CambiarPasswordPage';
import { rutasRetos } from './routes/retosRoutes';

function Inicio() {
  const { sesion } = useAuth();
  return <h1>Bienvenido, {sesion!.usuario.nombre}</h1>;
}

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/403', element: <h2 style={{ padding: 40 }}>403 · No tienes permiso para ver esta página</h2> },
  {
    element: <ProtectedRoute />,
    children: [
      { path: '/cambiar-password', element: <CambiarPasswordPage /> },
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Inicio /> },
          ...rutasRetos,   // rutas de Heylie
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);