import { franja } from '../data/reglas'
import { usuarioPorId } from '../data/demo'
import { useTareas } from '../state/contexto'
import { StaffMarco } from './StaffMarco'

/** Cuenta del staff: datos y cambio de contraseña (P-37). En el Avance 3 es solo vista. */
export function Cuenta() {
  const { usuarioId } = useTareas()
  const u = usuarioPorId(usuarioId)!
  return (
    <StaffMarco activa="cuenta">
      <p className="kicker">Tu perfil · Staff</p>
      <h1 className="titulo-pantalla">{u.nombre}</h1>
      <dl className="datos">
        <dt>Correo</dt><dd>{u.correo}</dd>
        <dt>Teléfono</dt><dd>{u.telefono}</dd>
        <dt>Disponibilidad</dt><dd>{franja(u.disponibilidad)}</dd>
      </dl>
      <button className="boton secundario" type="button" aria-disabled="true" aria-describedby="nota-clave">Cambiar contraseña</button>
      <p id="nota-clave" className="pequeno suave motivo">Disponible cuando se conecte el inicio de sesión.</p>
      <a className="boton secundario" href="#/">Cerrar sesión</a>
    </StaffMarco>
  )
}
