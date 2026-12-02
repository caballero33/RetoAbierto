import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/useAuth';
import { mensajeError } from '../../api/client';

const schema = z.object({
  correo: z.string().trim().min(1, 'El correo es obligatorio').email('Formato de correo inválido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
});
type Form = z.infer<typeof schema>;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<Form>({ resolver: zodResolver(schema) });

  const onSubmit = async (d: Form) => {
    setError('');
    try { await login(d.correo, d.password); navigate('/'); }
    catch (e) { setError(mensajeError(e)); }
  };

  return (
    <div className="login">
      <div className="hero">
        <div className="brand">Reto<b>Abierto</b></div>
        <h1>Problemas reales.<br /><em>Talento</em> universitario.</h1>
        <p>Conectamos empresas con equipos de estudiantes que resuelven sus retos.</p>
      </div>
      <div className="form">
        <form onSubmit={handleSubmit(onSubmit)}>
          <h2>Iniciar sesión</h2>
          <input className="input" placeholder="Correo" {...register('correo')} />
          {errors.correo && <span className="err">{errors.correo.message}</span>}
          <input className="input" type="password" placeholder="Contraseña" {...register('password')} />
          {errors.password && <span className="err">{errors.password.message}</span>}
          {error && <span className="err">{error}</span>}
          <button className="btn" disabled={isSubmitting}>{isSubmitting ? 'Ingresando...' : 'Entrar'}</button>
          <small style={{ textAlign: 'center' }}>
            ¿Eres empresa? <Link to="/registro-empresa">Registra tu cuenta</Link>
          </small>
        </form>
      </div>
    </div>
  );
}