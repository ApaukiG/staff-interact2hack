import { USUARIOS } from '../data/demo'
import { Icono } from '../components/Icono'
import { ir } from '../state/ruta'
import { useTareas } from '../state/contexto'

/** Entrada del prototipo. Sin inicio de sesión real todavía: se elige con qué usuario entrar. */
export function Inicio() {
  const { setUsuarioId } = useTareas()
  const entrar = (id: string, perfil: string) => {
    setUsuarioId(id)
    ir(perfil === 'admin' ? '/admin' : '/tareas')
  }
  return (
    <main className="movil movil-cuerpo">
      <p className="kicker">Staff · Interact2Hack</p>
      <h1 className="titulo-pantalla">Entrar</h1>
      <p className="suave">Prototipo del Avance 3 · modo demo. El inicio de sesión con correo y contraseña llega con la base de datos.</p>
      <div className="lista bloque">
        {USUARIOS.map((u) => (
          <button key={u.id} type="button" className="tarjeta entrada" onClick={() => entrar(u.id, u.perfil)}>
            <span className="kicker suave">{u.perfil === 'admin' ? 'Administrador · computadora' : 'Staff · celular'}</span>
            <span className="destacado">{u.nombre}</span>
            <Icono nombre="chevron" clase="ic chevron" />
          </button>
        ))}
      </div>
    </main>
  )
}
