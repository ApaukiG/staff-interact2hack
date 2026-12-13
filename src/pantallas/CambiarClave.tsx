import { useState, type FormEvent } from 'react'
import { Aviso } from '../components/Aviso'
import { CampoClave } from '../components/CampoClave'
import { LARGO_MINIMO_CLAVE, validarClaveNueva, type CampoClave as Campo } from '../data/reglas'
import { useTareas } from '../state/contexto'
import { AdminMarco } from './AdminMarco'
import { StaffMarco } from './StaffMarco'

/** Spec 06 · HU-03: cambiar la contraseña con la sesión iniciada, pidiendo la actual (S-06-3, P-37). */
export function CambiarClave() {
  const { usuario, cambiarClave } = useTareas()
  const [actual, setActual] = useState('')
  const [nueva, setNueva] = useState('')
  const [repetida, setRepetida] = useState('')
  const [errores, setErrores] = useState<Partial<Record<Campo, string>>>({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [listo, setListo] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const admin = usuario?.perfil === 'admin'
  const volver = admin ? '#/admin' : '#/cuenta'

  const limpiar = (c: Campo) => { setErrores((x) => ({ ...x, [c]: undefined })); setListo(false) }

  const guardar = async (e: FormEvent) => {
    e.preventDefault()
    if (guardando) return
    const v = validarClaveNueva({ actual, nueva, repetida }, true)
    setErrores(v)
    setErrorGeneral('')
    setListo(false)
    const primero = (['actual', 'nueva', 'repetida'] as const).find((c) => v[c])
    if (primero) return document.getElementById(primero)?.focus()
    setGuardando(true)
    const r = await cambiarClave(actual, nueva)
    setGuardando(false)
    if (r.campo) { setErrores({ [r.campo]: r.error }); return document.getElementById(r.campo)?.focus() }
    if (r.error) return setErrorGeneral(r.error)
    setActual(''); setNueva(''); setRepetida('')
    setListo(true)
  }

  const contenido = (
    <>
      <p className="kicker">{admin ? 'Tu cuenta' : 'Tu perfil'}</p>
      <h1 className="titulo-pantalla">Cambiar contraseña</h1>
      {errorGeneral && <Aviso tipo="error">{errorGeneral}</Aviso>}
      <form className="columna bloque" onSubmit={guardar} noValidate>
        <CampoClave id="actual" etiqueta="Contraseña actual" valor={actual} autocompletar="current-password"
          cambiar={(v) => { setActual(v); limpiar('actual') }} error={errores.actual} />
        <CampoClave id="nueva" etiqueta="Contraseña nueva" valor={nueva} autocompletar="new-password"
          cambiar={(v) => { setNueva(v); limpiar('nueva') }} nota={`Al menos ${LARGO_MINIMO_CLAVE} caracteres.`} error={errores.nueva} />
        <CampoClave id="repetida" etiqueta="Repite la contraseña nueva" valor={repetida} autocompletar="new-password"
          cambiar={(v) => { setRepetida(v); limpiar('repetida') }} error={errores.repetida} />
        <div className="acciones">
          <button type="submit" className="boton primario" aria-disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar contraseña'}</button>
          <a className="boton secundario" href={volver}>Cancelar</a>
        </div>
        {listo && <Aviso tipo="exito">Tu contraseña cambió.</Aviso>}
      </form>
    </>
  )
  return admin ? <AdminMarco>{contenido}</AdminMarco> : <StaffMarco activa="cuenta">{contenido}</StaffMarco>
}
