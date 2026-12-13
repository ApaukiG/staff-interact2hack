import type { ReactNode } from 'react'
import { Aviso } from '../components/Aviso'
import { Icono } from '../components/Icono'
import { cuando, porVencer, visibleParaStaff } from '../data/reglas'
import { useTareas } from '../state/contexto'

/** Marco del celular: aviso «por vencer» fijo arriba (R26) y navegación inferior (7.12). */
export function StaffMarco({ activa, ocultarNav = false, children }: {
  activa?: 'tareas' | 'historial' | 'cuenta'
  ocultarNav?: boolean
  children: ReactNode
}) {
  const { tareas, ahora, usuario } = useTareas()
  const usuarioId = usuario?.id ?? ''
  const urgente = tareas
    .filter((t) => visibleParaStaff(t, usuarioId) && porVencer(t, ahora))
    .sort((a, b) => a.vence.localeCompare(b.vence))[0]

  const pestanas = [
    { id: 'tareas', texto: 'Mis tareas', icono: 'lista', ruta: '#/tareas' },
    { id: 'historial', texto: 'Historial', icono: 'historial', ruta: '#/historial' },
    { id: 'cuenta', texto: 'Cuenta', icono: 'persona', ruta: '#/cuenta' },
  ] as const

  return (
    <div className="movil">
      {urgente && (
        <div className="aviso-fijo">
          <Aviso tipo="por-vencer">«{urgente.titulo}» vence a las {cuando(urgente.vence, ahora)}.</Aviso>
        </div>
      )}
      <main className="movil-cuerpo">{children}</main>
      {!ocultarNav && (
        <nav className="nav" aria-label="Principal">
          {pestanas.map((p) => (
            <a key={p.id} href={p.ruta} aria-current={activa === p.id ? 'page' : undefined}>
              <Icono nombre={p.icono} />
              {p.texto}
            </a>
          ))}
        </nav>
      )}
    </div>
  )
}
