import type { ReactNode } from 'react'
import { ir } from '../state/ruta'
import { useTareas } from '../state/contexto'

/** Marco de escritorio del administrador (§6: contenedor de 1200 px). */
export function AdminMarco({ children }: { children: ReactNode }) {
  const { usuario, cerrarSesion } = useTareas()
  return (
    <div className="escritorio">
      <header className="barra-admin">
        <a href="#/admin" className="kicker marca-app">Staff · Interact2Hack</a>
        <span className="suave pequeno">{usuario?.nombre} · Administrador</span>
        <button type="button" className="enlace dato" onClick={async () => { await cerrarSesion(); ir('/') }}>Salir</button>
      </header>
      <main className="escritorio-cuerpo">{children}</main>
    </div>
  )
}
