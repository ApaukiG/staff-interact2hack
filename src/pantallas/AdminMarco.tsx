import type { ReactNode } from 'react'
import { ir, useRuta } from '../state/ruta'
import { useTareas } from '../state/contexto'

/** Marco de escritorio del administrador (§6: contenedor de 1200 px). */
export function AdminMarco({ children }: { children: ReactNode }) {
  const { usuario, cerrarSesion } = useTareas()
  const ruta = useRuta()
  // Spec 04: «Usuarios» incluye la lista y el formulario; el resto del administrador es el tablero.
  const enUsuarios = ruta.startsWith('/admin/usuario')
  const enTablero = !enUsuarios && ruta !== '/cuenta/clave'
  return (
    <div className="escritorio">
      <header className="barra-admin">
        <a href="#/admin" className="kicker marca-app">Staff · Interact2Hack</a>
        <nav className="nav-admin" aria-label="Secciones del administrador">
          <a href="#/admin" aria-current={enTablero ? 'page' : undefined}>Tablero</a>
          <a href="#/admin/usuarios" aria-current={enUsuarios ? 'page' : undefined}>Usuarios</a>
        </nav>
        <span className="suave pequeno">{usuario?.nombre} · Administrador</span>
        <a href="#/cuenta/clave" className="dato" aria-current={ruta === '/cuenta/clave' ? 'page' : undefined}>Cambiar contraseña</a>
        <button type="button" className="enlace dato" onClick={async () => { await cerrarSesion(); ir('/') }}>Salir</button>
      </header>
      <main className="escritorio-cuerpo">{children}</main>
    </div>
  )
}
