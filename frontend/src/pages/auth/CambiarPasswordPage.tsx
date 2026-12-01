import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { cambiarPassword } from '../../api/auth';
import { mensajeError } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';

// Política del documento: mínimo 8 caracteres, una mayúscula y un número
const schema = z.object({
  passwordActual: z.string().min(1, 'Obligatoria'),
  passwordNueva: z.string().min(8, 'Mínimo 8 caracteres')
    .regex(/[A-Z]/, 'Debe incluir una mayúscula').regex(/[0-9]/, 'Debe incluir un número'),
  confirmacion: z.string(),
}).refine((d) => d.passwordNueva === d.confirmacion, { path: ['confirmacion'], message: 'No coincide' });
type Form = z.infer<typeof schema>;

export default function CambiarPasswordPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors } } = useForm<Form>({ resolver: zodResolver(schema) });

  const onSubmit = async (d: Form) => {
    try {
      await cambiarPassword(d.passwordActual, d.passwordNueva, d.confirmacion);
      logout();                 // obliga a iniciar sesión con la nueva contraseña
      navigate('/login');
    } catch (e) { setError(mensajeError(e)); }
  };

  return (
    <div className="login">
      <div className="form" style={{ gridColumn: '1 / -1' }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <h2>Debes cambiar tu contraseña</h2>
          <input className="input" type="password" placeholder="Contraseña actual" {...register('passwordActual')} />
          {errors.passwordActual && <span className="err">{errors.passwordActual.message}</span>}
          <input className="input" type="password" placeholder="Nueva contraseña" {...register('passwordNueva')} />
          {errors.passwordNueva && <span className="err">{errors.passwordNueva.message}</span>}
          <input className="input" type="password" placeholder="Confirmar nueva contraseña" {...register('confirmacion')} />
          {errors.confirmacion && <span className="err">{errors.confirmacion.message}</span>}
          {error && <span className="err">{error}</span>}
          <button className="btn">Guardar</button>
        </form>
      </div>
    </div>
  );
}