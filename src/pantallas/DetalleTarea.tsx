import { useState } from 'react'
import { Aviso } from '../components/Aviso'
import { Contador } from '../components/Contador'
import { DeslizaFinalizar } from '../components/DeslizaFinalizar'
import { Insignia, MarcaTiempo } from '../components/Estado'
import { NotaOrganizador } from '../components/NotaOrganizador'
import { Icono } from '../components/Icono'
import { cuando, estadoDe, nombreLugar, visibleParaStaff } from '../data/reglas'
import type { Usuario } from '../data/tipos'
import { useTareas } from '../state/contexto'
import { EstadoCargando } from '../components/EstadoCargando'
import { StaffMarco } from './StaffMarco'

/** Ejecución de una tarea en el celular (E4). */
export function DetalleTarea({ id }: { id: string }) {
  const { tareas, lugares, ahora, usuario, usuarioPorId, marcarPaso, finalizar, cargando } = useTareas()
  const usuarioId = usuario?.id ?? ''
  // Si el usuario ya no existe o no se puede ver (R23), se usa un texto de respaldo.
  const primerNombre = (id: string) => usuarioPorId(id)?.nombre.split(' ')[0] ?? 'quien la finalizó'
  const [observaciones, setObservaciones] = useState('')
  const [error, setError] = useState('')
  const tarea = tareas.find((t) => t.id === id)

  if (cargando) return <StaffMarco><EstadoCargando /></StaffMarco>

  if (!tarea || !visibleParaStaff(tarea, usuarioId)) {
    return (
      <StaffMarco>
        <Aviso tipo="error">Esta tarea no existe o no está asignada a ti.</Aviso>
        <a className="boton secundario" href="#/tareas">Volver a mis tareas</a>
      </StaffMarco>
    )
  }

  const estado = estadoDe(tarea, ahora)
  const enEjecucion = estado === 'ejecucion'
  const hechos = tarea.checklist.filter((p) => p.hecho).length
  const total = tarea.checklist.length
  const faltan = total - hechos
  const companeros = tarea.responsables.filter((r) => r !== usuarioId).map(usuarioPorId).filter((u): u is Usuario => Boolean(u))

  if (tarea.completadaPor) {
    return (
      <StaffMarco activa="historial">
        <Aviso tipo="exito">
          Tarea finalizada por {usuarioPorId(tarea.completadaPor)?.nombre ?? 'quien la finalizó'} · {cuando(tarea.completadaEn!, ahora)}.
        </Aviso>
        <h1 className="titulo-pantalla">{tarea.titulo}</h1>
        <NotaOrganizador texto={tarea.observacionesAdmin} />
        {tarea.observaciones && (
          <section className="bloque">
            <h2 className="kicker suave">{tarea.completadaPor === usuarioId ? 'Tus observaciones' : `Observaciones de ${primerNombre(tarea.completadaPor)}`}</h2>
            <p className="texto-libre">{tarea.observaciones}</p>
          </section>
        )}
        <a className="boton secundario" href="#/tareas">Volver a mis tareas</a>
      </StaffMarco>
    )
  }

  return (
    // R19: mientras está en ejecución no hay navegación ni «Volver».
    <StaffMarco ocultarNav={enEjecucion}>
      {enEjecucion ? (
        <p className="pequeno suave">Termina la tarea para volver a tu lista.</p>
      ) : (
        <a className="volver" href="#/tareas"><Icono nombre="atras" />Mis tareas</a>
      )}

      <div className="fila-flex">
        <Insignia estado={estado} />
        <MarcaTiempo tarea={tarea} ahora={ahora} />
      </div>
      <h1 className="titulo-pantalla">{tarea.titulo}</h1>
      <p className="dato con-icono"><Icono nombre="lugar" clase="ic ic-chico" />{nombreLugar(lugares, tarea.lugarId)} · vence {cuando(tarea.vence, ahora)}</p>

      <Contador tarea={tarea} ahora={ahora} />

      <NotaOrganizador texto={tarea.observacionesAdmin} />

      {error && <div role="alert"><Aviso tipo="error">{error}</Aviso></div>}

      <fieldset className="checklist">
        <legend className="kicker">Checklist · {hechos} de {total}</legend>
        {tarea.checklist.map((p) => (
          <label key={p.id} className="paso">
            <span className="casilla">
              <input type="checkbox" checked={p.hecho} onChange={async () => setError((await marcarPaso(tarea.id, p.id)) ?? '')} />
              <Icono nombre="check" clase="ic marca-check" />
            </span>
            <span className="texto-paso">{p.texto}</span>
          </label>
        ))}
      </fieldset>

      {companeros.length > 0 && (
        <section className="bloque">
          <h2 className="kicker suave">Con quién la haces</h2>
          {companeros.map((c) => (
            <div key={c.id} className="contacto">
              <span className="destacado">{c.nombre}</span>
              <a href={`tel:${c.telefono}`}><Icono nombre="tel" clase="ic ic-chico" />Llamar</a>
            </div>
          ))}
        </section>
      )}

      <div className="campo bloque">
        <label htmlFor="observaciones">Tus observaciones (opcional)</label>
        <textarea id="observaciones" value={observaciones} onChange={(e) => setObservaciones(e.target.value)}
          placeholder="Algo que el organizador deba saber" />
      </div>

      <DeslizaFinalizar
        habilitado={faltan === 0}
        motivo={`Marca ${faltan === 1 ? 'el paso que falta' : `los ${faltan} pasos que faltan`} para poder finalizar.`}
        alFinalizar={async () => setError((await finalizar(tarea.id, observaciones)) ?? '')}
      />
    </StaffMarco>
  )
}
