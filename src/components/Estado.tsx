import { ETIQUETA_ESTADO, minutosRestantes, porVencer, textoFaltan } from '../data/reglas'
import type { Estado, Tarea } from '../data/tipos'
import { Icono, type NombreIcono } from './Icono'

const ICONO_ESTADO: Record<Estado, NombreIcono> = {
  'no-asignada': 'vacio', pendiente: 'reloj', ejecucion: 'play', vencida: 'alerta', completada: 'check',
}

/** 7.3 Insignia de estado: siempre con texto (principio 4). */
export function Insignia({ estado }: { estado: Estado }) {
  return (
    <span className={`insignia e-${estado}`}>
      <Icono nombre={ICONO_ESTADO[estado]} clase="ic ic-chico" />
      {ETIQUETA_ESTADO[estado]}
    </span>
  )
}

/** 7.4 Marca de tiempo: acompaña a la insignia, nunca la reemplaza. */
export function MarcaTiempo({ tarea, ahora }: { tarea: Tarea; ahora: number }) {
  if (tarea.completadaPor) return null
  return (
    <>
      {porVencer(tarea, ahora) && (
        <span className="marca m-por-vencer">
          <Icono nombre="arena" clase="ic ic-chico" />{textoFaltan(minutosRestantes(tarea, ahora))}
        </span>
      )}
      {tarea.urgente && (
        <span className="marca m-urgente">
          <Icono nombre="rayo" clase="ic ic-chico" />Urgente
        </span>
      )}
    </>
  )
}

/** 5.1 Marca «En edición» (R17, solo escritorio): otro administrador está editando la tarea. */
export function MarcaEdicion({ nombre, id }: { nombre: string; id?: string }) {
  return (
    <span id={id} className="marca m-edicion">
      <Icono nombre="candado" clase="ic ic-chico" />En edición por {nombre}
    </span>
  )
}
