import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Icono } from './Icono'

/**
 * 7.9 Desliza para finalizar: resuelve la doble confirmación (R9) en un gesto.
 * Con teclado: mantener Enter o Espacio un segundo.
 */
export function DeslizaFinalizar({ habilitado, motivo, alFinalizar }: {
  habilitado: boolean
  motivo: string
  alFinalizar: () => void | Promise<void>
}) {
  const pista = useRef<HTMLDivElement>(null)
  const [avance, setAvance] = useState(0) // 0 a 1
  const [recorrido, setRecorrido] = useState(0) // px que puede moverse la perilla
  const arrastrando = useRef(false)
  const finalizando = useRef(false)
  const temporizador = useRef<number | undefined>(undefined)

  // Se mide en los manejadores (no en el render): ancho de la pista menos la perilla.
  const medir = () => {
    const el = pista.current
    const r = el ? el.clientWidth - el.clientHeight : 0
    setRecorrido(r)
    return r
  }

  // Avance (0 a 1) según la posición del dedo o del mouse.
  const avanceEn = (clientX: number) => {
    const el = pista.current
    if (!el) return 0
    const caja = el.getBoundingClientRect()
    const x = clientX - caja.left - caja.height / 2
    return Math.min(1, Math.max(0, x / (recorrido || medir() || 1)))
  }

  // Se finaliza una sola vez aunque lleguen dos eventos seguidos.
  const terminar = async () => {
    if (finalizando.current) return
    finalizando.current = true
    try {
      await alFinalizar()
    } finally {
      // Aunque falle (sin conexión, otra persona ya la completó), el deslizador vuelve a quedar usable.
      finalizando.current = false
      setAvance(0)
    }
  }

  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (arrastrando.current) setAvance(avanceEn(e.clientX))
  }

  // Al soltar se calcula con la posición final del gesto, no con el último render:
  // un deslizamiento rápido también finaliza.
  const soltar = (e: PointerEvent<HTMLDivElement>) => {
    if (!arrastrando.current) return
    arrastrando.current = false
    if (avanceEn(e.clientX) > 0.92) { setAvance(1); void terminar() }
    else setAvance(0)
  }

  const teclaAbajo = (e: KeyboardEvent) => {
    if (!habilitado || (e.key !== 'Enter' && e.key !== ' ') || temporizador.current) return
    e.preventDefault()
    medir()
    setAvance(1)
    temporizador.current = window.setTimeout(() => void terminar(), 1000)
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
        onPointerCancel={() => { arrastrando.current = false; setAvance(0) }}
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
