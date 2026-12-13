import { useId, useState, type KeyboardEvent } from 'react'
import { useTareas } from '../state/contexto'
import { Aviso } from './Aviso'

/**
 * Editor «Lugares del evento» dentro del formulario de tarea (R31, C-03; DESIGN.md §7.2, variante Lugar).
 * Agrega lugares y les cambia el nombre sin perder lo escrito en el formulario.
 * Vive dentro de un <form>: Enter no envía la tarea, solo hace la acción de su fila.
 * El error de un campo se borra en cuanto se vuelve a escribir en él.
 */
export function EditorLugares({ alAgregar, alCerrar }: { alAgregar: (id: string) => void; alCerrar: () => void }) {
  const { lugares, agregarLugar, renombrarLugar } = useTareas()
  const base = useId()
  const [nombres, setNombres] = useState<Record<string, string>>({})
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [nuevo, setNuevo] = useState('')
  const [exito, setExito] = useState('')

  const nombreEnCampo = (id: string, actual: string) => nombres[id] ?? actual

  const guardar = (id: string, actual: string) => {
    const nombre = nombreEnCampo(id, actual)
    if (nombre.trim() === actual) return
    const error = renombrarLugar(id, nombre)
    setErrores((e) => ({ ...e, [id]: error ?? '' }))
    if (!error) {
      setNombres((n) => { const { [id]: _quitado, ...resto } = n; return resto })
      setExito('Nombre guardado.')
    } else setExito('')
  }

  const agregar = () => {
    const r = agregarLugar(nuevo)
    setErrores((e) => ({ ...e, nuevo: r.error ?? '' }))
    if (r.id) {
      alAgregar(r.id)
      setNuevo('')
      setExito('Lugar agregado.')
    } else setExito('')
  }

  const conEnter = (accion: () => void) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); accion() }
  }

  return (
    <section className="editor-lugares" aria-labelledby={`${base}-titulo`}>
      <h2 id={`${base}-titulo`} className="kicker suave">Lugares del evento</h2>

      {lugares.map((l, i) => {
        const valor = nombreEnCampo(l.id, l.nombre)
        const cambio = valor.trim() !== l.nombre
        const error = errores[l.id]
        return (
          <div key={l.id} className={error ? 'campo error' : 'campo'}>
            <div className="fila-paso">
              <input aria-label={`Nombre del lugar ${i + 1}`} value={valor}
                aria-describedby={error ? `${base}-error-${l.id}` : undefined}
                onChange={(e) => { setNombres((n) => ({ ...n, [l.id]: e.target.value })); setErrores((er) => ({ ...er, [l.id]: '' })); setExito('') }}
                onKeyDown={conEnter(() => guardar(l.id, l.nombre))} />
              <button type="button" className="boton secundario chico" aria-disabled={!cambio}
                aria-label={`Guardar el nombre de ${l.nombre}`}
                onClick={() => cambio && guardar(l.id, l.nombre)}>Guardar</button>
            </div>
            {error && <span id={`${base}-error-${l.id}`} className="mensaje">{error}</span>}
          </div>
        )
      })}

      <div className={errores.nuevo ? 'campo error' : 'campo'}>
        <label htmlFor={`${base}-nuevo`}>Nuevo lugar</label>
        <div className="fila-paso">
          <input id={`${base}-nuevo`} autoFocus value={nuevo} placeholder="Por ejemplo, Da Vinci 105"
            aria-describedby={errores.nuevo ? `${base}-error-nuevo` : undefined}
            onChange={(e) => { setNuevo(e.target.value); setErrores((er) => ({ ...er, nuevo: '' })); setExito('') }} onKeyDown={conEnter(agregar)} />
          <button type="button" className="boton secundario chico" onClick={agregar}>Agregar</button>
        </div>
        {errores.nuevo && <span id={`${base}-error-nuevo`} className="mensaje">{errores.nuevo}</span>}
      </div>

      {exito && <Aviso tipo="exito">{exito}</Aviso>}

      <button type="button" className="boton secundario chico" onClick={alCerrar}>Listo</button>
    </section>
  )
}
