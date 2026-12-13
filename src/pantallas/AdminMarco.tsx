import type { ReactNode } from 'react'
import { usuarioPorId } from '../data/demo'
import { useTareas } from '../state/contexto'

/** Marco de escritorio del administrador (§6: contenedor de 1200 px). */
export function AdminMarco({ children }: { children: ReactNode }) {
  const { usuarioId } = useTareas()
  return (
    <div className="escritorio">
      <header className="barra-admin">
        <a href="#/admin" className="kicker marca-app">Staff · Interact2Hack</a>
        <span className="suave pequeno">{usuarioPorId(usuarioId)?.nombre} · Administrador</span>
        <a href="#/" className="dato">Salir</a>
      </header>
      <main className="escritorio-cuerpo">{children}</main>
    </div>
  )
}
