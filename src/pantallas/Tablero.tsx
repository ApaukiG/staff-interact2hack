import { Insignia, MarcaEdicion, MarcaTiempo } from '../components/Estado'
import { Icono } from '../components/Icono'
import { cuando, edicionDeOtro, estadoDe, GRUPOS, grupoDe, nombreLugar, porVencer } from '../data/reglas'
import { useTareas } from '../state/contexto'
import { AdminMarco } from './AdminMarco'
import { EstadoCargando } from '../components/EstadoCargando'
import { Aviso } from '../components/Aviso'

/** E5 · Tablero del administrador: todas las tareas (R27), agrupadas por prioridad (R13). */
export function Tablero() {
  const { tareas, lugares, ediciones, usuario, ahora, usuarioPorId, cargando } = useTareas()
  const visibles = tareas.filter((t) => !t.eliminada) // R21
  const porGrupo = GRUPOS.map((g) => ({
    ...g,
    tareas: visibles.filter((t) => grupoDe(t, ahora) === g.id).sort((a, b) => a.vence.localeCompare(b.vence)), // C-13
  }))
  const proxima = visibles.filter((t) => porVencer(t, ahora)).sort((a, b) => a.vence.localeCompare(b.vence))[0]

  if (cargando) return <AdminMarco><EstadoCargando bloques={6} /></AdminMarco>
  return (
    <AdminMarco>
      {proxima && <Aviso tipo="por-vencer">«{proxima.titulo}» vence a las {cuando(proxima.vence, ahora)}.</Aviso>}
      <div className="encabezado">
        <div>
          <p className="kicker">Interact2Hack · en vivo</p>
          <h1 className="titulo-pantalla">Tablero</h1>
        </div>
        <a className="boton primario" href="#/admin/nueva"><Icono nombre="mas" />Nueva tarea</a>
      </div>

      {/* 7.13 Resumen del tablero */}
      <div className="resumen">
        {porGrupo.map((g) => {
          const alerta = g.id === 'vencidas' && g.tareas.length > 0
          return (
            // Botón y no enlace: el # de la URL lo usa el enrutador para cambiar de pantalla.
            <button key={g.id} type="button" className={`indicador${alerta ? ' alerta' : ''}`}
              disabled={g.tareas.length === 0}
              onClick={() => document.getElementById(`grupo-${g.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
              <span className="num">{g.tareas.length}</span>
              <span className="kicker">{g.id === 'vencidas' && !alerta ? 'Sin tareas vencidas' : g.nombre}</span>
            </button>
          )
        })}
      </div>

      {/* 7.14 Filas del tablero */}
      <div className="tabla-scroll">
        <table>
          <caption>Tablero de tareas, ordenado por prioridad</caption>
          <thead>
            <tr><th>Vence</th><th>Tarea</th><th>Lugar</th><th>Responsables</th><th>Estado</th><th><span className="oculto">Acción</span></th></tr>
          </thead>
          {porGrupo.filter((g) => g.tareas.length > 0).map((g) => (
            <tbody key={g.id} id={`grupo-${g.id}`}>
              <tr className="grupo"><th colSpan={6} scope="colgroup">{g.nombre} · {g.tareas.length}</th></tr>
              {g.tareas.map((t) => {
                const estado = estadoDe(t, ahora)
                const bloqueada = estado === 'ejecucion' || estado === 'completada' // R7, R16
                // R17: otro administrador la está editando.
                const edicion = bloqueada ? undefined : edicionDeOtro(ediciones, t.id, usuario?.id, ahora)
                const editor = edicion?.adminId ? usuarioPorId(edicion.adminId)?.nombre.split(' ')[0] ?? 'otro administrador' : undefined
                const accion = estado === 'no-asignada' || estado === 'vencida' ? 'Asignar' : 'Editar'
                const nombres = t.responsables.map((r) => usuarioPorId(r)?.nombre.split(' ')[0]).join(', ')
                return (
                  <tr key={t.id} className={`f f-${g.id}`}>
                    <td className="hora">{cuando(t.vence, ahora)}</td>
                    <td className="destacado-celda">{t.titulo}</td>
                    <td>{nombreLugar(lugares, t.lugarId)}</td>
                    <td className={nombres ? '' : 'suave'}>
                      {nombres || (t.urgente ? 'Todo el staff' : 'Sin responsables')}
                      {t.completadaPor && <span className="pequeno suave bloque-linea">Completó: {usuarioPorId(t.completadaPor)?.nombre}</span>}
                    </td>
                    <td>
                      <div className="fila-flex">
                        <Insignia estado={estado} /><MarcaTiempo tarea={t} ahora={ahora} />
                        {editor && <MarcaEdicion nombre={editor} id={`edicion-${t.id}`} />}
                      </div>
                    </td>
                    <td>
                      {bloqueada ? (
                        <span className="pequeno suave">{estado === 'completada' ? 'Registro' : 'Bloqueada'}</span>
                      ) : editor ? (
                        // R17: deshabilitado; el motivo es la marca «En edición por …» de la columna Estado.
                        <button type="button" className="boton secundario chico" aria-disabled="true" aria-describedby={`edicion-${t.id}`}>
                          {accion}
                        </button>
                      ) : (
                        <a className="boton secundario chico" href={`#/admin/tarea/${t.id}`}>{accion}</a>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          ))}
        </table>
      </div>
    </AdminMarco>
  )
}
