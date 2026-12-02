
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { crearReto, listarHabilidades } from '../../api/retos';
import { mensajeError } from '../../api/client';
import type { Habilidad } from '../../types/retos';

// Validaciones del formulario.
const schema = z.object({
  titulo: z.string()
    .min(1, 'El título es obligatorio')
    .max(150, 'El título no puede superar los 150 caracteres'),

  descripcion: z.string()
    .min(1, 'La descripción es obligatoria'),

  entregables: z.string()
    .min(1, 'Los entregables son obligatorios'),

  maxIntegrantes: z.coerce.number()
    .int('Debe ser un número entero')
    .gt(0, 'Debe ser mayor que cero'),

  horasEstimadas: z.coerce.number()
    .int('Debe ser un número entero')
    .gt(0, 'Debe ser mayor que cero'),

  fechaLimite: z.string().refine(
    (fecha) => fecha !== '' && new Date(fecha) > new Date(),
    'La fecha límite debe ser futura'
  ),

  habilidades: z.array(
    z.object({
      habilidadId: z.string(),
      nivelRequerido: z.number().min(1).max(5),
    })
  ).min(1, 'Selecciona al menos una habilidad'),
});

type FormularioRetoInput = z.input<typeof schema>;
type FormularioReto = z.output<typeof schema>;

export default function CrearRetoPage() {
  const navigate = useNavigate();

  const [catalogo, setCatalogo] = useState<Habilidad[]>([]);
  const [error, setError] = useState('');
  const [cargandoHabilidades, setCargandoHabilidades] = useState(true);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormularioRetoInput, unknown, FormularioReto>({
    resolver: zodResolver(schema),
    defaultValues: {
      habilidades: [],
    },
  });

  // Cargar las habilidades disponibles.
  useEffect(() => {
    const cargarHabilidades = async () => {
      try {
        const resultado = await listarHabilidades();
        setCatalogo(resultado);
      } catch (e) {
        setError(mensajeError(e));
      } finally {
        setCargandoHabilidades(false);
      }
    };

    cargarHabilidades();
  }, []);

  // Registrar el nuevo reto.
  const onSubmit = async (datos: FormularioReto) => {
    setError('');

    try {
      const creado = await crearReto(datos);
      navigate('/retos/' + creado.id);
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  return (
    <section>
      <div style={{ marginBottom: 20 }}>
        <Link to="/retos">← Volver a los retos</Link>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="card"
        style={{
          display: 'grid',
          gap: 12,
          maxWidth: 700,
        }}
      >
        <h1>Crear nuevo reto</h1>

        <p>
          Completa la información para registrar un nuevo reto.
          El reto se guardará inicialmente como borrador.
        </p>

        <div>
          <label htmlFor="titulo">Título del reto</label>
          <input
            id="titulo"
            className="input"
            placeholder="Escribe el título del reto"
            {...register('titulo')}
          />
          {errors.titulo && (
            <span className="err">{errors.titulo.message}</span>
          )}
        </div>

        <div>
          <label htmlFor="descripcion">Descripción</label>
          <textarea
            id="descripcion"
            className="input"
            rows={4}
            placeholder="Describe el problema o necesidad que se desea resolver"
            {...register('descripcion')}
          />
          {errors.descripcion && (
            <span className="err">{errors.descripcion.message}</span>
          )}
        </div>

        <div>
          <label htmlFor="entregables">Entregables esperados</label>
          <textarea
            id="entregables"
            className="input"
            rows={3}
            placeholder="Describe los resultados que deberá entregar el equipo"
            {...register('entregables')}
          />
          {errors.entregables && (
            <span className="err">{errors.entregables.message}</span>
          )}
        </div>

        <div>
          <label htmlFor="maxIntegrantes">
            Máximo de integrantes por equipo
          </label>
          <input
            id="maxIntegrantes"
            className="input"
            type="number"
            min="1"
            placeholder="Ej. 5"
            {...register('maxIntegrantes')}
          />
          {errors.maxIntegrantes && (
            <span className="err">{errors.maxIntegrantes.message}</span>
          )}
        </div>

        <div>
          <label htmlFor="horasEstimadas">Horas estimadas</label>
          <input
            id="horasEstimadas"
            className="input"
            type="number"
            min="1"
            placeholder="Ej. 40"
            {...register('horasEstimadas')}
          />
          {errors.horasEstimadas && (
            <span className="err">{errors.horasEstimadas.message}</span>
          )}
        </div>

        <div>
          <label htmlFor="fechaLimite">Fecha límite</label>
          <input
            id="fechaLimite"
            className="input"
            type="date"
            {...register('fechaLimite')}
          />
          {errors.fechaLimite && (
            <span className="err">{errors.fechaLimite.message}</span>
          )}
        </div>

        <div>
          <strong>Habilidades requeridas</strong>

          {cargandoHabilidades ? (
            <p>Cargando habilidades...</p>
          ) : catalogo.length === 0 ? (
            <p>No hay habilidades disponibles en el catálogo.</p>
          ) : (
            <Controller
              name="habilidades"
              control={control}
              render={({ field }) => (
                <div style={{ marginTop: 10 }}>
                  {catalogo.map((habilidad) => {
                    const seleccionada = field.value.find(
                      (item) => item.habilidadId === habilidad.id
                    );

                    return (
                      <div
                        key={habilidad.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          marginBottom: 10,
                          flexWrap: 'wrap',
                        }}
                      >
                        <label style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                        }}>
                          <input
                            type="checkbox"
                            checked={!!seleccionada}
                            onChange={(e) => {
                              field.onChange(
                                e.target.checked
                                  ? [
                                      ...field.value,
                                      {
                                        habilidadId: habilidad.id,
                                        nivelRequerido: 3,
                                      },
                                    ]
                                  : field.value.filter(
                                      (item) =>
                                        item.habilidadId !== habilidad.id
                                    )
                              );
                            }}
                          />
                          {habilidad.nombre}
                        </label>

                        {seleccionada && (
                          <select
                            className="input"
                            value={seleccionada.nivelRequerido}
                            onChange={(e) => {
                              field.onChange(
                                field.value.map((item) =>
                                  item.habilidadId === habilidad.id
                                    ? {
                                        ...item,
                                        nivelRequerido: Number(e.target.value),
                                      }
                                    : item
                                )
                              );
                            }}
                          >
                            {[1, 2, 3, 4, 5].map((nivel) => (
                              <option key={nivel} value={nivel}>
                                Nivel {nivel}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            />
          )}

          {errors.habilidades && (
            <span className="err">{errors.habilidades.message}</span>
          )}
        </div>

        {error && <p className="err">{error}</p>}

        <button
          type="submit"
          className="btn"
          disabled={isSubmitting || cargandoHabilidades}
        >
          {isSubmitting ? 'Guardando...' : 'Crear reto'}
        </button>
      </form>
    </section>
  );
}
