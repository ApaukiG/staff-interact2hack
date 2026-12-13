import { useState, type FormEvent } from 'react'
import { Aviso } from '../components/Aviso'
import { useTareas } from '../state/contexto'

/** Spec 06 · HU-02: pedir el enlace para crear una contraseña nueva (P-16). `vencido`: llegó por un enlace que ya no sirve. */
export function Recuperar({ vencido = false }: { vencido?: boolean }) {
  const { pedirRecuperacion } = useTareas()
  const [correo, setCorreo] = useState('')
  const [error, setError] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    if (enviando) return
    if (!correo.trim()) { setError('Escribe tu correo.'); return document.getElementById('correo')?.focus() }
    setEnviando(true)
    setError('')
    const fallo = await pedirRecuperacion(correo)
    setEnviando(false)
    if (fallo) return setError(fallo)
    setEnviado(true)
  }

  return (
    <main className="movil movil-cuerpo">
      <p className="kicker">Staff · Interact2Hack</p>
      <h1 className="titulo-pantalla">Recupera tu contraseña</h1>
      {vencido && !enviado && <Aviso tipo="error">El enlace ya no sirve. Pide uno nuevo.</Aviso>}
      <form className="columna bloque" onSubmit={enviar} noValidate>
        <div className={error ? 'campo error' : 'campo'}>
          <label htmlFor="correo">Correo de la universidad</label>
          <input id="correo" type="email" autoComplete="username" value={correo}
            onChange={(e) => { setCorreo(e.target.value); setError(''); setEnviado(false) }}
            aria-invalid={!!error} aria-describedby={error ? 'error-correo' : undefined} />
          {error && <span id="error-correo" className="mensaje" role="alert">{error}</span>}
        </div>
        <button type="submit" className="boton primario" aria-disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar enlace'}</button>
        {/* S-06-2: el mismo mensaje exista o no la cuenta. */}
        {enviado && (
          <Aviso tipo="info">Si ese correo está registrado, te llegará un enlace para crear una contraseña nueva. Revisa también la carpeta de spam. Si no te llega en unos minutos, vuelve a pedirlo.</Aviso>
        )}
        <a className="volver" href="#/">Volver a entrar</a>
      </form>
    </main>
  )
}
