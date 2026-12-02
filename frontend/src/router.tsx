import { createBrowserRouter, Navigate } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute';
import AppLayout from './components/AppLayout';
import InicioPage from './pages/InicioPage';
import LoginPage from './pages/auth/LoginPage';
import RegistroEmpresaPage from './pages/auth/RegistroEmpresaPage';
import CambiarPasswordPage from './pages/auth/CambiarPasswordPage';
import { rutasRetos } from './routes/retosRoutes';
import { rutasPlataforma } from './routes/appRoutes';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/registro-empresa', element: <RegistroEmpresaPage /> },
  { path: '/403', element: <h2 style={{ padding: 40 }}>403 · No tienes permiso para ver esta página</h2> },
  {
    element: <ProtectedRoute />,
    children: [
      { path: '/cambiar-password', element: <CambiarPasswordPage /> },
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <InicioPage /> },
          ...rutasRetos,
          ...rutasPlataforma,
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
