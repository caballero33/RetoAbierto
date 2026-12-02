import type { RouteObject } from 'react-router-dom';
import ProtectedRoute from '../auth/ProtectedRoute';
import UniversidadesPage from '../pages/admin/UniversidadesPage';
import EmpresasAdminPage from '../pages/admin/EmpresasAdminPage';
import EstudiantesPage from '../pages/universidad/EstudiantesPage';
import BecasPage from '../pages/universidad/BecasPage';
import MiPerfilPage from '../pages/estudiantes/MiPerfilPage';
import MiEmpresaPage from '../pages/empresa/MiEmpresaPage';
import AsignacionesPage from '../pages/asignaciones/AsignacionesPage';
import AsignacionDetallePage from '../pages/asignaciones/AsignacionDetallePage';

export const rutasPlataforma: RouteObject[] = [
  {
    element: <ProtectedRoute roles={['AdminPlataforma']} />,
    children: [
      { path: 'admin/universidades', element: <UniversidadesPage /> },
      { path: 'admin/empresas', element: <EmpresasAdminPage /> },
    ],
  },
  {
    element: <ProtectedRoute roles={['AdminUniversidad']} />,
    children: [
      { path: 'universidad/estudiantes', element: <EstudiantesPage /> },
    ],
  },
  {
    element: <ProtectedRoute roles={['AdminUniversidad', 'Estudiante']} />,
    children: [
      { path: 'becas', element: <BecasPage /> },
    ],
  },
  {
    element: <ProtectedRoute roles={['Estudiante']} />,
    children: [
      { path: 'mi-perfil', element: <MiPerfilPage /> },
    ],
  },
  {
    element: <ProtectedRoute roles={['AdminEmpresa', 'Evaluador']} />,
    children: [
      { path: 'empresa', element: <MiEmpresaPage /> },
    ],
  },
  {
    element: <ProtectedRoute roles={['AdminEmpresa', 'Evaluador', 'Estudiante', 'AdminUniversidad']} />,
    children: [
      { path: 'asignaciones', element: <AsignacionesPage /> },
      { path: 'asignaciones/:id', element: <AsignacionDetallePage /> },
    ],
  },
];
