import { useState, type FormEvent } from 'react'
import { Aviso } from '../components/Aviso'
import { useTareas } from '../state/contexto'

/** HU-01 · Inicio de sesión con el correo de la universidad (R1: sin registro público). */
export function Inicio() {
  const { iniciarSesion } = useTareas()
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')
  const [entrando, setEntrando] = useState(false)

  const entrar = async (e: FormEvent) => {
    e.preventDefault()
    if (entrando) return
    if (!correo.trim() || !clave) return setError('Escribe tu correo y tu contraseña.')
    setEntrando(true)
    setError('')
    const fallo = await iniciarSesion(correo, clave)
    setEntrando(false)
    if (fallo) setError(fallo)
    // Si entra, la app cambia sola a la pantalla de su perfil.
  }

  return (
    <main className="movil movil-cuerpo">
      <p className="kicker">Staff · Interact2Hack</p>
      <h1 className="titulo-pantalla">Entrar</h1>
      <form className="columna bloque" onSubmit={entrar} noValidate>
        {error && <div role="alert"><Aviso tipo="error">{error}</Aviso></div>}
        <div className="campo">
          <label htmlFor="correo">Correo de la universidad</label>
          <input id="correo" type="email" autoComplete="username" value={correo} onChange={(e) => setCorreo(e.target.value)} />
        </div>
        <div className="campo">
          <label htmlFor="clave">Contraseña</label>
          <input id="clave" type="password" autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} />
        </div>
        <button type="submit" className="boton primario" aria-disabled={entrando}>{entrando ? 'Entrando…' : 'Entrar'}</button>
        <a className="volver" href="#/recuperar">¿Olvidaste tu contraseña?</a>
        <p className="pequeno suave">Tu cuenta la crea el organizador del evento.</p>
      </form>
    </main>
  )
}
