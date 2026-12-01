import { useAuth } from '../auth/useAuth';

export default function InicioPage() {
  const { sesion } = useAuth();
  return <h1>Bienvenido, {sesion!.usuario.nombre}</h1>;
}
