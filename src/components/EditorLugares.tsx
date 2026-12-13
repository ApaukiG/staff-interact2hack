import { useId, useState, type KeyboardEvent } from 'react'
import { limpiarNombreLugar } from '../data/reglas'
import { useTareas } from '../state/contexto'
import { Icono } from './Icono'

/**
 * Editor «Lugares del evento» dentro del formulario de tarea (R31, C-03; DESIGN.md §7.2, variante Lugar).
 * - Agrega lugares y les cambia el nombre sin perder lo escrito en el formulario.
 * - Vive dentro de un <form>: Enter no envía la tarea, solo hace la acción de su fila.
 * - El lugar agregado se elige para la tarea solo si el campo Lugar estaba vacío (`elegirNuevo`).
 * - «Listo» con cambios sin guardar avisa primero; un segundo «Listo» los descarta.
 */
export function EditorLugares({ elegirNuevo, alAgregar, alCerrar }: {
  elegirNuevo: boolean
  alAgregar: (id: string) => void
  alCerrar: () => void
}) {
  const { lugares, agregarLugar, renombrarLugar } = useTareas()
  const base = useId()
  const [nombres, setNombres] = useState<Record<string, string>>({})
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [nuevo, setNuevo] = useState('')
  const [estado, setEstado] = useState('') // texto de la región viva
  const [avisoBorradores, setAvisoBorradores] = useState(false)

  const valorDe = (id: string, actual: string) => nombres[id] ?? actual
  const cambio = (id: string, actual: string) => limpiarNombreLugar(valorDe(id, actual)) !== actual

  // Vacía la región viva y la vuelve a llenar para que un mismo mensaje se anuncie otra vez.
  const anunciar = (texto: string) => {
    setEstado('')
    requestAnimationFrame(() => setEstado(texto))
  }

  const limpiarError = (clave: string) => setErrores((er) => ({ ...er, [clave]: '' }))

  const [ocupado, setOcupado] = useState(false)

  const guardar = async (id: string, actual: string) => {
    if (!cambio(id, actual) || ocupado) return
    setOcupado(true)
    const error = await renombrarLugar(id, valorDe(id, actual))
    setOcupado(false)
    setErrores((er) => ({ ...er, [id]: error ?? '' }))
    if (error) return setEstado('')
    setNombres(({ [id]: _guardado, ...resto }) => resto)
    setAvisoBorradores(false)
    anunciar('Nombre guardado.')
  }

  const agregar = async () => {
    if (ocupado) return
    setOcupado(true)
    const r = await agregarLugar(nuevo)
    setOcupado(false)
    setErrores((er) => ({ ...er, nuevo: r.error ?? '' }))
    if (!r.id) return setEstado('')
    if (elegirNuevo) alAgregar(r.id)
    setNuevo('')
    setAvisoBorradores(false)
    anunciar(elegirNuevo ? 'Lugar agregado y elegido para esta tarea.' : 'Lugar agregado. Elígelo en la lista si es el de esta tarea.')
  }

  const pendientes = lugares.filter((l) => cambio(l.id, l.nombre)).map((l) => l.nombre)
  if (limpiarNombreLugar(nuevo)) pendientes.push('Nuevo lugar')

  const cerrar = () => {
    if (pendientes.length > 0 && !avisoBorradores) return setAvisoBorradores(true)
    alCerrar()
  }

  const conEnter = (accion: () => void | Promise<void>) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); void accion() }
  }

  return (
    <section className="editor-lugares" aria-labelledby={`${base}-titulo`}>
      <h2 id={`${base}-titulo`} className="kicker suave">Lugares del evento</h2>
      <p id={`${base}-motivo`} className="pequeno suave">Cambia un nombre para poder guardarlo.</p>

      {lugares.map((l) => {
        const hayCambio = cambio(l.id, l.nombre)
        const error = errores[l.id]
        return (
          <div key={l.id} className={error ? 'campo error' : 'campo'}>
            <div className="fila-paso">
              <input aria-label={`Nombre de ${l.nombre}`} value={valorDe(l.id, l.nombre)}
                aria-describedby={error ? `${base}-error-${l.id}` : undefined}
                onChange={(e) => { setNombres((n) => ({ ...n, [l.id]: e.target.value })); limpiarError(l.id) }}
                onKeyDown={conEnter(() => guardar(l.id, l.nombre))} />
              <button type="button" className="boton secundario chico" aria-disabled={!hayCambio}
                aria-label={`Guardar el nombre de ${l.nombre}`}
                aria-describedby={hayCambio ? undefined : `${base}-motivo`}
                onClick={() => void guardar(l.id, l.nombre)}>Guardar</button>
            </div>
            {error && <span id={`${base}-error-${l.id}`} className="mensaje" role="alert">{error}</span>}
          </div>
        )
      })}

      <div className={errores.nuevo ? 'campo error' : 'campo'}>
        <label htmlFor={`${base}-nuevo`}>Nuevo lugar</label>
        <div className="fila-paso">
          <input id={`${base}-nuevo`} autoFocus value={nuevo} placeholder="Por ejemplo, Da Vinci 105"
            aria-describedby={errores.nuevo ? `${base}-error-nuevo` : undefined}
            onChange={(e) => { setNuevo(e.target.value); limpiarError('nuevo') }} onKeyDown={conEnter(agregar)} />
          <button type="button" className="boton secundario chico" aria-disabled={ocupado} onClick={() => void agregar()}>Agregar</button>
        </div>
        {errores.nuevo && <span id={`${base}-error-nuevo`} className="mensaje" role="alert">{errores.nuevo}</span>}
      </div>

      {/* Región viva siempre montada: los lectores de pantalla anuncian cada cambio de texto. */}
      <div role="status" aria-live="polite">
        {estado && (
          <div className="aviso a-exito"><Icono nombre="check" /><div>{estado}</div></div>
        )}
      </div>

      {avisoBorradores && pendientes.length > 0 && (
        <div className="aviso a-info" role="alert">
          <Icono nombre="info" />
          <div>Tienes cambios sin guardar en: {pendientes.join(', ')}. Guárdalos, o pulsa «Listo» otra vez para descartarlos.</div>
        </div>
      )}

      <button type="button" className="boton secundario chico" onClick={cerrar}>Listo</button>
    </section>
  )
}
