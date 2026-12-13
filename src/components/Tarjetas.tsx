import { cuando, estadoDe, minutosRestantes, textoFaltan } from '../data/reglas'
import type { Tarea } from '../data/tipos'
import { Insignia, MarcaTiempo } from './Estado'
import { Icono } from './Icono'

/** 7.5 Tarjeta de tarea (celular). Es un enlace a la tarea. */
export function TarjetaTarea({ tarea, ahora }: { tarea: Tarea; ahora: number }) {
  return (
    <a className="tarjeta" href={`#/tarea/${tarea.id}`}>
      <div className="arriba">
        <Insignia estado={estadoDe(tarea, ahora)} />
        <span className="hora">{cuando(tarea.vence, ahora)}</span>
      </div>
      <h3>{tarea.titulo}</h3>
      <div className="abajo">
        <span className="dato"><Icono nombre="lugar" clase="ic ic-chico" />{tarea.lugar}</span>
        <MarcaTiempo tarea={tarea} ahora={ahora} />
      </div>
      <Icono nombre="chevron" clase="ic chevron" />
    </a>
  )
}

/** 7.6 Tarjeta señal: la tarea en ejecución o la que vence primero (C-2). */
export function TarjetaSenal({ tarea, ahora }: { tarea: Tarea; ahora: number }) {
  const estado = estadoDe(tarea, ahora)
  const min = minutosRestantes(tarea, ahora)
  const hechos = tarea.checklist.filter((p) => p.hecho).length
  const kicker =
    estado === 'ejecucion' ? 'Ahora · en ejecución'
      : estado === 'vencida' ? `Vencida · venció ${cuando(tarea.vence, ahora)}`
        : min < 60 ? `Ahora · ${textoFaltan(min).toLowerCase()}` : `Siguiente · vence ${cuando(tarea.vence, ahora)}`
  return (
    <a className="senal" href={`#/tarea/${tarea.id}`}>
      <p className="kicker">{kicker}</p>
      <p className="titulo">{tarea.titulo}</p>
      <p className="destacado"><Icono nombre="lugar" clase="ic ic-chico" />{tarea.lugar}</p>
      <p className="destacado">{hechos} de {tarea.checklist.length} pasos</p>
    </a>
  )
}
