import { useState, type FormEvent } from 'react'
import { Aviso } from '../components/Aviso'
import { EstadoCargando } from '../components/EstadoCargando'
import { Icono } from '../components/Icono'
import { HORAS_DESDE, HORAS_HASTA, LARGO_MAXIMO_NOMBRE, LARGO_MAXIMO_TELEFONO, textoHora, validarUsuario, type CampoUsuario, type DatosUsuario } from '../data/reglas'
import type { Perfil, Usuario } from '../data/tipos'
import { dejarAviso } from '../state/avisos'
import { useTareas } from '../state/contexto'
import { ir } from '../state/ruta'
import { AdminMarco } from './AdminMarco'
import { MensajeCredenciales, type UsuarioCreado } from './MensajeCredenciales'

/** Spec 04 · HU-04 (crear) y HU-05 (editar). */
export function FormUsuario({ id }: { id?: string }) {
  const { usuarios, cargando } = useTareas()
  if (cargando) return <AdminMarco><EstadoCargando /></AdminMarco>
  const original = id ? usuarios.find((u) => u.id === id && u.activo) : undefined
  if (id && !original) {
    return (
      <AdminMarco>
        <Aviso tipo="error">Ese usuario no existe o fue eliminado.</Aviso>
        <a className="boton secundario" href="#/admin/usuarios">Volver a usuarios</a>
      </AdminMarco>
    )
  }
  return <Formulario original={original} />
}

function Formulario({ original }: { original?: Usuario }) {
  const { usuarios, usuario, crearUsuario, editarUsuario } = useTareas()
  const nuevo = !original
  const soyYo = original?.id === usuario?.id
  const [d, setD] = useState<DatosUsuario>({
    nombre: original?.nombre ?? '',
    correo: original?.correo ?? '',
    telefono: original?.telefono ?? '',
    perfil: original?.perfil ?? 'staff',
    desde: original?.disponibilidad.desde ?? 8,
    hasta: original?.disponibilidad.hasta ?? 18,
    clave: '',
  })
  const [errores, setErrores] = useState<Partial<Record<CampoUsuario, string>>>({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [guardando, setGuardando] = useState(false)
  // Spec 05: después de crear, se muestra el mensaje con sus credenciales en lugar de volver a la lista.
  const [creado, setCreado] = useState<UsuarioCreado>()

  const cambiar = <K extends keyof DatosUsuario>(campo: K, valor: DatosUsuario[K]) => {
    setD((x) => ({ ...x, [campo]: valor }))
    // El error de un campo se quita apenas se corrige; el resto se revisa al volver a guardar.
    const conError: CampoUsuario = campo === 'desde' || campo === 'hasta' ? 'disponibilidad' : campo
    setErrores((e) => (e[conError] ? { ...e, [conError]: undefined } : e))
  }

  const guardar = async (ev: FormEvent) => {
    ev.preventDefault()
    if (guardando) return
    const e = validarUsuario(d, usuarios, nuevo)
    setErrores(e)
    setErrorGeneral('')
    if (Object.keys(e).length) {
      // El foco va al primer campo con error para que se escuche el mensaje.
      const primero = (['nombre', 'correo', 'telefono', 'perfil', 'disponibilidad', 'clave'] as const).find((c) => e[c])
      document.getElementById(primero === 'disponibilidad' ? 'hasta' : primero ?? '')?.focus()
      return
    }
    setGuardando(true)
    if (!original) {
      const r = await crearUsuario(d)
      setGuardando(false)
      if (r.errores && Object.keys(r.errores).length) return setErrores(r.errores)
      if (r.error) return setErrorGeneral(r.error)
      return setCreado({ nombre: d.nombre, correo: d.correo, telefono: d.telefono, clave: d.clave ?? '' })
    } else {
      const fallo = await editarUsuario(original.id, d)
      setGuardando(false)
      if (fallo) return setErrorGeneral(fallo)
      dejarAviso(`Se guardaron los cambios de ${d.nombre.trim()}.`)
    }
    ir('/admin/usuarios')
  }

  const campo = (c: CampoUsuario) => (errores[c] ? 'campo error' : 'campo')
  const describe = (c: CampoUsuario, extra?: string) =>
    [errores[c] ? `error-${c}` : '', extra ?? ''].filter(Boolean).join(' ') || undefined
  const mensaje = (c: CampoUsuario) =>
    errores[c] && <span id={`error-${c}`} className="mensaje" role="alert">{errores[c]}</span>

  if (creado) return <MensajeCredenciales usuario={creado} />

  return (
    <AdminMarco>
      <a className="volver" href="#/admin/usuarios"><Icono nombre="atras" />Usuarios</a>
      <p className="kicker">{nuevo ? 'Nuevo usuario' : 'Editar usuario'}</p>
      <h1 className="titulo-pantalla">{original ? original.nombre : 'Crear usuario'}</h1>

      {errorGeneral && <Aviso tipo="error">{errorGeneral}</Aviso>}
      <form className="formulario" onSubmit={guardar} noValidate>
        <div className="columna">
          <div className={campo('nombre')}>
            <label htmlFor="nombre">Nombre</label>
            <input id="nombre" autoComplete="off" maxLength={LARGO_MAXIMO_NOMBRE} value={d.nombre} onChange={(e) => cambiar('nombre', e.target.value)}
              aria-invalid={!!errores.nombre} aria-describedby={describe('nombre')} />
            {mensaje('nombre')}
          </div>

          <div className={campo('correo')}>
            <label htmlFor="correo">Correo de la universidad</label>
            {nuevo ? (
              <input id="correo" type="email" autoComplete="off" spellCheck={false} value={d.correo}
                onChange={(e) => cambiar('correo', e.target.value)} aria-invalid={!!errores.correo} aria-describedby={describe('correo')} />
            ) : (
              // S-04-3: el correo es su usuario para entrar y no se cambia.
              <>
                <input id="correo" type="email" value={d.correo} readOnly aria-describedby="nota-correo" />
                <span id="nota-correo" className="pequeno suave">El correo no se cambia: es su usuario para entrar.</span>
              </>
            )}
            {mensaje('correo')}
          </div>

          <div className={campo('telefono')}>
            <label htmlFor="telefono">Teléfono</label>
            <input id="telefono" type="tel" autoComplete="off" inputMode="tel" maxLength={LARGO_MAXIMO_TELEFONO} value={d.telefono}
              onChange={(e) => cambiar('telefono', e.target.value)} aria-invalid={!!errores.telefono} aria-describedby={describe('telefono')} />
            {mensaje('telefono')}
          </div>

          <div className={campo('perfil')}>
            <label htmlFor="perfil">Perfil</label>
            {soyYo ? (
              // La base de datos no deja que el administrador se quite su propio perfil (spec 03).
              <>
                <input id="perfil" value="Administrador" readOnly aria-describedby="nota-perfil" />
                <span id="nota-perfil" className="pequeno suave">No puedes cambiar tu propio perfil.</span>
              </>
            ) : (
              // R2, P-13: un solo perfil por usuario.
              <select id="perfil" value={d.perfil} onChange={(e) => cambiar('perfil', e.target.value as Perfil)}
                aria-invalid={!!errores.perfil} aria-describedby={describe('perfil')}>
                <option value="staff">Staff</option>
                <option value="admin">Administrador</option>
              </select>
            )}
            {mensaje('perfil')}
          </div>
        </div>

        <div className="columna">
          {/* R15: la disponibilidad cuenta para las próximas asignaciones; las tareas ya asignadas no cambian (HU-05). */}
          <div className="campo">
            <label htmlFor="desde">Disponible desde</label>
            <select id="desde" value={d.desde} onChange={(e) => cambiar('desde', Number(e.target.value))}>
              {HORAS_DESDE.map((h) => <option key={h} value={h}>{textoHora(h)}</option>)}
            </select>
          </div>
          <div className={campo('disponibilidad')}>
            <label htmlFor="hasta">Disponible hasta</label>
            <select id="hasta" value={d.hasta} onChange={(e) => cambiar('hasta', Number(e.target.value))}
              aria-invalid={!!errores.disponibilidad} aria-describedby={describe('disponibilidad', nuevo ? undefined : 'nota-disp')}>
              {HORAS_HASTA.map((h) => <option key={h} value={h}>{textoHora(h)}</option>)}
            </select>
            {!nuevo && <span id="nota-disp" className="pequeno suave">Cuenta para las próximas asignaciones. Sus tareas ya asignadas no cambian.</span>}
            {mensaje('disponibilidad')}
          </div>

          {nuevo && (
            // Decisión del 13 de diciembre: contraseña temporal, sin correo. Spec 05: después se envía por WhatsApp o en persona.
            <div className={campo('clave')}>
              <label htmlFor="clave">Contraseña temporal</label>
              <input id="clave" type="text" autoComplete="new-password" spellCheck={false} value={d.clave}
                onChange={(e) => cambiar('clave', e.target.value)} aria-invalid={!!errores.clave} aria-describedby={describe('clave', 'nota-clave')} />
              <span id="nota-clave" className="pequeno suave">Después de crearlo podrás enviársela por WhatsApp o entregársela en persona. Podrá entrar con ella desde el primer momento.</span>
              {mensaje('clave')}
            </div>
          )}

          <div className="acciones">
            <button type="submit" className="boton primario" aria-disabled={guardando}>
              {guardando ? 'Guardando…' : nuevo ? 'Crear usuario' : 'Guardar cambios'}
            </button>
            <a className="boton secundario" href="#/admin/usuarios">Cancelar</a>
          </div>
        </div>
      </form>
    </AdminMarco>
  )
}
