import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Icono } from './Icono'

/**
 * 7.9 Desliza para finalizar: resuelve la doble confirmación (R9) en un gesto.
 * Con teclado: mantener Enter o Espacio un segundo.
 */
export function DeslizaFinalizar({ habilitado, motivo, alFinalizar }: {
  habilitado: boolean
  motivo: string
  alFinalizar: () => void
}) {
  const pista = useRef<HTMLDivElement>(null)
  const [avance, setAvance] = useState(0) // 0 a 1
  const [recorrido, setRecorrido] = useState(0) // px que puede moverse la perilla
  const arrastrando = useRef(false)
  const temporizador = useRef<number | undefined>(undefined)

  // Se mide en los manejadores (no en el render): ancho de la pista menos la perilla.
  const medir = () => {
    const el = pista.current
    const r = el ? el.clientWidth - el.clientHeight : 0
    setRecorrido(r)
    return r
  }

  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (!arrastrando.current || !pista.current) return
    const caja = pista.current.getBoundingClientRect()
    const x = e.clientX - caja.left - caja.height / 2
    setAvance(Math.min(1, Math.max(0, x / (recorrido || medir()))))
  }

  const soltar = () => {
    if (!arrastrando.current) return
    arrastrando.current = false
    if (avance > 0.92) alFinalizar()
    else setAvance(0)
  }

  const teclaAbajo = (e: KeyboardEvent) => {
    if (!habilitado || (e.key !== 'Enter' && e.key !== ' ') || temporizador.current) return
    e.preventDefault()
    medir()
    setAvance(1)
    temporizador.current = window.setTimeout(alFinalizar, 1000)
  }
  const teclaArriba = () => {
    window.clearTimeout(temporizador.current)
    temporizador.current = undefined
    setAvance(0)
  }

  return (
    <div>
      <div
        ref={pista}
        className="deslizador"
        role="button"
        tabIndex={0}
        aria-disabled={!habilitado}
        aria-describedby={habilitado ? undefined : 'motivo-finalizar'}
        aria-label="Finalizar tarea"
        onPointerDown={(e) => { if (habilitado) { medir(); arrastrando.current = true; e.currentTarget.setPointerCapture(e.pointerId) } }}
        onPointerMove={mover}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onKeyDown={teclaAbajo}
        onKeyUp={teclaArriba}
        onBlur={teclaArriba}
      >
        <span className="perilla" style={{ transform: `translateX(${avance * recorrido}px)` }}>
          <Icono nombre="chevron" />
        </span>
        <span>{habilitado ? 'Desliza para finalizar' : 'Finalizar tarea'}</span>
      </div>
      {!habilitado && <p id="motivo-finalizar" className="pequeno suave motivo">{motivo}</p>}
    </div>
  )
}
