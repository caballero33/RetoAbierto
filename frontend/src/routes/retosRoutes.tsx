
import type { RouteObject } from 'react-router-dom';

import ProtectedRoute from '../auth/ProtectedRoute';

import RetosPage from '../pages/retos/RetosPage';
import RetoDetallePage from '../pages/retos/RetoDetallePage';
import CrearRetoPage from '../pages/retos/CrearRetoPage';

import MisPostulacionesPage from '../pages/postulaciones/MisPostulacionesPage';
import PostulacionesRetoPage from '../pages/postulaciones/PostulacionesRetoPage';

// Rutas de retos y postulaciones protegidas según el rol.
export const rutasRetos: RouteObject[] = [
  {
    element: (
      <ProtectedRoute roles={['Estudiante', 'AdminEmpresa', 'Evaluador']} />
    ),
    children: [
      {
        path: 'retos',
        element: <RetosPage />,
      },
      {
        path: 'retos/:id',
        element: <RetoDetallePage />,
      },
    ],
  },
  {
    element: <ProtectedRoute roles={['AdminEmpresa']} />,
    children: [
      {
        path: 'retos/nuevo',
        element: <CrearRetoPage />,
      },
    ],
  },
  {
    element: <ProtectedRoute roles={['AdminEmpresa', 'Evaluador']} />,
    children: [
      {
        path: 'retos/:id/postulaciones',
        element: <PostulacionesRetoPage />,
      },
    ],
  },
  {
    element: <ProtectedRoute roles={['Estudiante']} />,
    children: [
      {
        path: 'postulaciones/mias',
        element: <MisPostulacionesPage />,
      },
    ],
  },
];
