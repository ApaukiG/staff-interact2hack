import { useState, type FormEvent } from 'react'
import { Aviso } from '../components/Aviso'
import { CampoClave } from '../components/CampoClave'
import { LARGO_MINIMO_CLAVE, validarClaveNueva, type CampoClave as Campo } from '../data/reglas'
import { useTareas } from '../state/contexto'
import { ir } from '../state/ruta'

/**
 * Spec 06 · «Crea tu contraseña»: por el enlace del correo (HU-02) o en el primer ingreso con la contraseña
 * temporal (S-06-4). La única otra salida es cerrar sesión.
 */
export function NuevaClave({ modo }: { modo: 'recuperacion' | 'primer-ingreso' }) {
  const { guardarClaveNueva, cerrarSesion } = useTareas()
  const [nueva, setNueva] = useState('')
  const [repetida, setRepetida] = useState('')
  const [errores, setErrores] = useState<Partial<Record<Campo, string>>>({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [guardando, setGuardando] = useState(false)
  // La contraseña ya cambió pero falta quitar la marca: el reintento solo hace ese paso.
  const [yaCambiada, setYaCambiada] = useState(false)

  const guardar = async (e: FormEvent) => {
    e.preventDefault()
    if (guardando) return
    const v = validarClaveNueva({ nueva, repetida }, false)
    setErrores(v)
    setErrorGeneral('')
    if (Object.keys(v).length) return document.getElementById(v.nueva ? 'nueva' : 'repetida')?.focus()
    setGuardando(true)
    const r = await guardarClaveNueva(nueva, yaCambiada)
    setGuardando(false)
    if (r.claveCambiada) setYaCambiada(true)
    if (r.campo) { setErrores({ [r.campo]: r.error }); return document.getElementById(r.campo)?.focus() }
    if (r.error) return setErrorGeneral(r.error)
    ir('/') // Cada perfil sigue a su pantalla de inicio.
  }

  return (
    <main className="movil movil-cuerpo">
      <p className="kicker">{modo === 'primer-ingreso' ? 'Primer ingreso' : 'Staff · Interact2Hack'}</p>
      <h1 className="titulo-pantalla">Crea tu contraseña</h1>
      {modo === 'primer-ingreso' && <Aviso tipo="info">Por seguridad, cambia la contraseña temporal que te entregaron.</Aviso>}
      {errorGeneral && <Aviso tipo="error">{errorGeneral}</Aviso>}
      <form className="columna bloque" onSubmit={guardar} noValidate>
        <CampoClave id="nueva" etiqueta="Contraseña nueva" valor={nueva} autocompletar="new-password"
          cambiar={(v) => { setNueva(v); setErrores((x) => ({ ...x, nueva: undefined })) }}
          nota={`Al menos ${LARGO_MINIMO_CLAVE} caracteres.`} error={errores.nueva} />
        <CampoClave id="repetida" etiqueta="Repite la contraseña nueva" valor={repetida} autocompletar="new-password"
          cambiar={(v) => { setRepetida(v); setErrores((x) => ({ ...x, repetida: undefined })) }} error={errores.repetida} />
        <button type="submit" className="boton primario" aria-disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar contraseña'}</button>
        <button type="button" className="enlace volver" onClick={() => void cerrarSesion()}>Cerrar sesión</button>
      </form>
    </main>
  )
}
