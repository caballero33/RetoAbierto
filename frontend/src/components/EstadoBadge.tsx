
import type { RetoEstado, PostulacionEstado } from '../types/retos';

type Estado = RetoEstado | PostulacionEstado;

interface EstadoBadgeProps {
  estado: Estado;
}

const estilos: Record<Estado, string> = {
  Borrador: 'badge',
  Abierto: 'badge',
  EnCurso: 'badge',
  Cerrado: 'badge',
  Cancelado: 'badge',
  Enviada: 'badge',
  EnRevision: 'badge',
  Aceptada: 'badge',
  Rechazada: 'badge',
  Retirada: 'badge',
};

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
};

export default function EstadoBadge({ estado }: EstadoBadgeProps) {
  return (
    <span className={estilos[estado]}>
      {etiquetas[estado]}
    </span>
  );
}
