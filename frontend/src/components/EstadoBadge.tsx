import type { RetoEstado, PostulacionEstado } from '../types/retos';
import type { AsignacionEstado, BecaEstado, MetaEstado } from '../types/plataforma';

type Estado = RetoEstado | PostulacionEstado | AsignacionEstado | MetaEstado | BecaEstado;

interface EstadoBadgeProps {
  estado: Estado;
}

const etiquetas: Record<Estado, string> = {
  Borrador: 'Borrador',
  Abierto: 'Abierto',
  EnCurso: 'En curso',
  Cerrado: 'Cerrado',
  Cancelado: 'Cancelado',
  Enviada: 'Enviada',
  EnRevision: 'En revisión',
  Aceptada: 'Aceptada',
  Rechazada: 'Rechazada',
  Retirada: 'Retirada',
  Completada: 'Completada',
  Cancelada: 'Cancelada',
  Pendiente: 'Pendiente',
  EnProgreso: 'En progreso',
  Cumplida: 'Cumplida',
  Validada: 'Validada',
  Finalizada: 'Finalizada',
};

export default function EstadoBadge({ estado }: EstadoBadgeProps) {
  return <span className="badge">{etiquetas[estado] ?? estado}</span>;
}
