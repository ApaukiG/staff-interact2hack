import { useId } from 'react'
import { limpiarObservaciones } from '../data/reglas'

/** Observaciones del organizador (R30, C-02; DESIGN.md §7.16). Sin texto, no se muestra nada. */
export function NotaOrganizador({ texto }: { texto?: string }) {
  const id = useId()
  const limpio = limpiarObservaciones(texto)
  if (!limpio) return null
  return (
    <section className="nota-organizador" aria-labelledby={id}>
      <h2 id={id} className="kicker suave">Observaciones del organizador</h2>
      <p className="texto-libre">{limpio}</p>
    </section>
  )
}
