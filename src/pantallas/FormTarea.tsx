import { useRef, useState, type FormEvent } from 'react'
import { Aviso } from '../components/Aviso'
import { Icono } from '../components/Icono'
import { EditorLugares } from '../components/EditorLugares'
import { disponibleA, estadoDe, franja, limpiarObservaciones, lugarValido, nombreLugar, soloReasignable } from '../data/reglas'
import type { PasoChecklist, Tarea } from '../data/tipos'
import { EstadoCargando } from '../components/EstadoCargando'
import { ir } from '../state/ruta'
import { useTareas } from '../state/contexto'
import { useEdicion, type EstadoEdicion } from '../state/edicion'
import { AdminMarco } from './AdminMarco'

// datetime-local trabaja con hora local sin zona.
const aLocal = (iso: string) => {
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

// Los pasos nuevos llevan «nuevo-» para que la base de datos les asigne su id.
let siguiente = 0
const nuevoPaso = (): PasoChecklist => ({ id: `nuevo-${++siguiente}`, texto: '', hecho: false })

const primerNombre = (nombre: string) => nombre.split(' ')[0]
/** S-07-4: otro administrador tomó la tarea mientras no se pudo renovar la marca. */
const textoPerdida = (por: string) =>
  `Ahora ${primerNombre(por)} está editando esta tarea, porque no se pudo renovar tu edición a tiempo. Tus cambios no se pueden guardar: vuelve al tablero.`

/**
 * E3 · Crear, editar y reasignar tareas. Espera a que lleguen los datos y, si es una tarea existente,
 * a tener la marca «En edición» (R17) antes de armar el formulario, para que sus campos salgan de los datos al día.
 */
export function FormTarea({ id }: { id?: string }) {
  const { tareas, cargando, ahora } = useTareas()
  const original = id ? tareas.find((t) => t.id === id) : undefined
  const estado = original ? estadoDe(original, ahora) : undefined
  // R7 y R16: una tarea en ejecución o completada no se edita, así que no pide marca.
  const editable = !!original && estado !== 'ejecucion' && estado !== 'completada'
  const edicion = useEdicion(!cargando && editable ? original.id : undefined)

  if (cargando) return <AdminMarco><EstadoCargando /></AdminMarco>
  if (id && !original) {
    return <AdminMarco><Aviso tipo="error">Esa tarea no existe.</Aviso><a className="boton secundario" href="#/admin">Volver al tablero</a></AdminMarco>
  }
  if (original && !editable) {
    return (
      <AdminMarco>
        <Aviso tipo="info">«{original.titulo}» está {estado === 'ejecucion' ? 'en ejecución' : 'completada'} y no se puede editar ni eliminar.</Aviso>
        <a className="boton secundario" href="#/admin">Volver al tablero</a>
      </AdminMarco>
    )
  }

  // R17: mientras se pide la marca, el formulario espera; si otro administrador la tiene, no se abre (S-07-2).
  if (edicion.tipo === 'pidiendo') return <AdminMarco><EstadoCargando /></AdminMarco>
  if (edicion.tipo === 'ocupada') {
    return (
      <AdminMarco>
        <a className="volver" href="#/admin"><Icono nombre="atras" />Tablero</a>
        <p className="kicker">{estado === 'vencida' ? 'Reasignar tarea vencida' : 'Editar tarea'}</p>
        <h1 className="titulo-pantalla">{original!.titulo}</h1>
        <Aviso tipo="info">Esta tarea está en edición por {primerNombre(edicion.por)}. Se abrirá sola cuando la suelte.</Aviso>
        <a className="boton secundario" href="#/admin">Volver al tablero</a>
      </AdminMarco>
    )
  }
  return <Formulario original={original} edicion={edicion} />
}

function Formulario({ original, edicion }: { original?: Tarea; edicion: EstadoEdicion }) {
  const { lugares, usuarios, ahora, guardarTarea, eliminarTarea } = useTareas()
  const estado = original ? estadoDe(original, ahora) : undefined

  const [titulo, setTitulo] = useState(original?.titulo ?? '')
  const [vence, setVence] = useState(original ? aLocal(original.vence) : aLocal(new Date(ahora + 2 * 3_600_000).toISOString()))
  const [lugarId, setLugarId] = useState(original?.lugarId ?? '')
  const [editandoLugares, setEditandoLugares] = useState(false)
  const botonLugares = useRef<HTMLButtonElement>(null)
  const [pasos, setPasos] = useState<PasoChecklist[]>(original?.checklist ?? [nuevoPaso()])
  const [responsables, setResponsables] = useState<string[]>(original?.responsables ?? [])
  const [urgente, setUrgente] = useState(original?.urgente ?? false)
  const [observacionesAdmin, setObservacionesAdmin] = useState(original?.observacionesAdmin ?? '')
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [guardando, setGuardando] = useState(false)
  const [errorGeneral, setErrorGeneral] = useState('')
  const elegirLugar = (id: string) => {
    setLugarId(id)
    setErrores(({ lugar: _resuelto, ...resto }) => resto)
  }

  // R7, R25: vencida que ya empezó → solo vencimiento y responsables; título, lugar, pasos y observaciones quedan como estaban.
  const soloReasignar = !!original && soloReasignable(original, ahora)

  const venceIso = vence ? new Date(vence).toISOString() : ''
  const staff = usuarios.filter((u) => u.perfil === 'staff' && u.activo)
  // R15: solo el staff disponible a la hora de vencimiento (supuesto del PRD §8).
  const disponibles = venceIso ? staff.filter((u) => disponibleA(u.disponibilidad, venceIso)) : staff
  const noDisponibles = staff.length - disponibles.length
  // Responsables elegidos que ya no están disponibles con la hora actual: se avisa antes de quitarlos.
  const quitados = responsables.filter((r) => !disponibles.some((d) => d.id === r)).map((r) => staff.find((u) => u.id === r)?.nombre).filter(Boolean)

  const validar = () => {
    const e: Record<string, string> = {}
    if (!titulo.trim()) e.titulo = 'Escribe un título para la tarea.'
    if (!vence) e.vence = 'Elige la fecha y hora de vencimiento.'
    else if (new Date(vence).getTime() <= ahora) e.vence = 'La hora de vencimiento ya pasó. Elige una hora futura.'
    if (!lugarValido(lugares, lugarId)) e.lugar = 'Elige un lugar de la lista.'
    if (!pasos.some((p) => p.texto.trim())) e.checklist = 'Agrega al menos un paso al checklist.'
    return e
  }

  const guardar = async (ev: FormEvent) => {
    ev.preventDefault()
    if (guardando) return
    const e = validar()
    setErrores(e)
    setErrorGeneral('')
    if (Object.keys(e).length) return
    if (edicion.tipo === 'perdida') return setErrorGeneral(textoPerdida(edicion.por)) // S-07-4
    setGuardando(true)
    const fallo = await guardarTarea({
      id: original?.id,
      titulo: titulo.trim(),
      vence: venceIso,
      lugarId,
      // Los pasos existentes conservan lo ya marcado: al reasignar una vencida (R25) no se pierde el avance.
      pasos: pasos.filter((p) => p.texto.trim()).map((p) => ({ id: p.id, texto: p.texto.trim() })),
      responsables: responsables.filter((r) => disponibles.some((d) => d.id === r)),
      urgente,
      observacionesAdmin: limpiarObservaciones(observacionesAdmin), // R30: opcional
    })
    setGuardando(false)
    if (fallo) return setErrorGeneral(fallo)
    ir('/admin')
  }

  const eliminar = async () => {
    if (edicion.tipo === 'perdida') return setErrorGeneral(textoPerdida(edicion.por)) // S-07-4
    if (!original || !window.confirm(`¿Eliminar «${original.titulo}»?`)) return
    const fallo = await eliminarTarea(original.id)
    if (fallo) return setErrorGeneral(fallo)
    ir('/admin')
  }

  const alternar = (uid: string) =>
    setResponsables((rs) => (rs.includes(uid) ? rs.filter((r) => r !== uid) : [...rs, uid]))

  const campo = (nombre: string) => (errores[nombre] ? 'campo error' : 'campo')
  const mensaje = (nombre: string) =>
    errores[nombre] && <span id={`error-${nombre}`} className="mensaje">{errores[nombre]}</span>

  return (
    <AdminMarco>
      <a className="volver" href="#/admin"><Icono nombre="atras" />Tablero</a>
      <p className="kicker">{original ? (estado === 'vencida' ? 'Reasignar tarea vencida' : 'Editar tarea') : 'Nueva tarea'}</p>
      <h1 className="titulo-pantalla">{original ? original.titulo : 'Crear tarea'}</h1>

      {errorGeneral && <div role="alert"><Aviso tipo="error">{errorGeneral}</Aviso></div>}
      {edicion.tipo === 'perdida' && !errorGeneral && <Aviso tipo="error">{textoPerdida(edicion.por)}</Aviso>}
      {edicion.tipo === 'sin-comprobar' && (
        <Aviso tipo="info">No se pudo comprobar si otro administrador está editando esta tarea. Si alguien más la tiene abierta, no se podrá guardar.</Aviso>
      )}
      <form className="formulario" onSubmit={guardar} noValidate>
        <div className="columna">
          {soloReasignar && (
            <Aviso tipo="info">Esta tarea venció cuando ya estaba en ejecución. Puedes cambiar su vencimiento y sus responsables; el avance del checklist se conserva.</Aviso>
          )}
          {!soloReasignar && (
            <div className={campo('titulo')}>
              <label htmlFor="titulo">Título</label>
              <input id="titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} aria-describedby={errores.titulo ? 'error-titulo' : undefined} />
              {mensaje('titulo')}
            </div>
          )}
          <div className={campo('vence')}>
            <label htmlFor="vence">Fecha y hora de vencimiento</label>
            <input id="vence" type="datetime-local" value={vence} onChange={(e) => setVence(e.target.value)} aria-describedby={errores.vence ? 'error-vence' : undefined} />
            {mensaje('vence')}
          </div>
          {soloReasignar && original ? (
            <dl className="resumen-fijo">
              <dt className="kicker">Lugar</dt>
              <dd>{nombreLugar(lugares, original.lugarId)}</dd>
              <dt className="kicker">Checklist</dt>
              <dd>
                {original.checklist.filter((p) => p.hecho).length} de {original.checklist.length} pasos hechos
                <ul>{original.checklist.map((p) => <li key={p.id}>{p.hecho ? 'Hecho: ' : 'Pendiente: '}{p.texto}</li>)}</ul>
              </dd>
              {original.observacionesAdmin && (<><dt className="kicker">Observaciones para el staff</dt><dd>{original.observacionesAdmin}</dd></>)}
            </dl>
          ) : (<>
          <div className={campo('lugar')}>
            <label htmlFor="lugar">Lugar</label>
            {/* P-26: siempre una lista, nunca texto libre */}
            <select id="lugar" value={lugarId} onChange={(e) => elegirLugar(e.target.value)} aria-describedby={errores.lugar ? 'error-lugar' : undefined}>
              <option value="">Elige un lugar</option>
              {lugares.map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
            </select>
            {mensaje('lugar')}
          </div>
          {/* R31, C-03: editar los lugares sin salir del formulario. Va fuera del campo Lugar para no heredar su estado de error. */}
          {editandoLugares ? (
            <EditorLugares
              elegirNuevo={!lugarId}
              alAgregar={elegirLugar}
              alCerrar={() => { setEditandoLugares(false); requestAnimationFrame(() => botonLugares.current?.focus()) }} />
          ) : (
            <button ref={botonLugares} type="button" className="boton secundario chico boton-lugares" onClick={() => setEditandoLugares(true)}>
              Editar lugares
            </button>
          )}

          <fieldset className={campo('checklist')}>
            <legend>Pasos del checklist</legend>
            {pasos.map((p, i) => (
              <div key={p.id} className="fila-paso">
                <input aria-label={`Paso ${i + 1}`} value={p.texto} placeholder={`Paso ${i + 1}`}
                  onChange={(e) => setPasos((ps) => ps.map((x) => (x.id === p.id ? { ...x, texto: e.target.value } : x)))} />
                {pasos.length > 1 && (
                  <button type="button" className="boton peligro chico" aria-label={`Quitar paso ${i + 1}`}
                    onClick={() => setPasos((ps) => ps.filter((x) => x.id !== p.id))}>Quitar</button>
                )}
              </div>
            ))}
            <button type="button" className="boton secundario chico" onClick={() => setPasos((ps) => [...ps, nuevoPaso()])}>
              <Icono nombre="mas" clase="ic ic-chico" />Agregar paso
            </button>
            {mensaje('checklist')}
          </fieldset>

          {/* R30, C-02: observaciones opcionales del organizador para el staff */}
          <div className="campo">
            <label htmlFor="observaciones-admin">Observaciones para el staff (opcional)</label>
            <textarea id="observaciones-admin" value={observacionesAdmin} onChange={(e) => setObservacionesAdmin(e.target.value)}
              placeholder="Indicaciones que no son pasos del checklist" />
          </div>
          </>)}
        </div>

        <div className="columna">
          <fieldset className="campo">
            <legend>Responsables</legend>
            <p className="pequeno suave">Solo aparece el staff disponible a la hora de vencimiento. Sin responsables, la tarea queda «No asignada».</p>
            {disponibles.map((u) => (
              <label key={u.id} className="opcion">
                <input type="checkbox" checked={responsables.includes(u.id)} onChange={() => alternar(u.id)} />
                <span className="destacado">{u.nombre}</span>
                <span className="disp">{franja(u.disponibilidad)}</span>
              </label>
            ))}
            {disponibles.length === 0 && <p className="vacio">Nadie del staff está disponible a esa hora.</p>}
            {quitados.length > 0 && (
              <Aviso tipo="info">
                {quitados.join(' y ')} no {quitados.length === 1 ? 'está disponible' : 'están disponibles'} a esa hora y {quitados.length === 1 ? 'se quitará' : 'se quitarán'} al guardar.
              </Aviso>
            )}
            {noDisponibles > 0 && <p className="pequeno suave">{noDisponibles} {noDisponibles === 1 ? 'persona no está disponible' : 'personas no están disponibles'} a esa hora.</p>}
          </fieldset>

          {!soloReasignar && (
            <label className="opcion">
              <input type="checkbox" checked={urgente} onChange={(e) => setUrgente(e.target.checked)} />
              <span>Esta tarea es urgente (abierta a todo el staff)</span>
            </label>
          )}

          <div className="acciones">
            <button type="submit" className="boton primario" aria-disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar tarea'}</button>
            <a className="boton secundario" href="#/admin">Cancelar</a>
            {original && !soloReasignar && (
              <button type="button" className="boton peligro"
                onClick={eliminar}>
                Eliminar
              </button>
            )}
          </div>
        </div>
      </form>
    </AdminMarco>
  )
}
