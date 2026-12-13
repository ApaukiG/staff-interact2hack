import { franja } from '../data/reglas'
import { ir } from '../state/ruta'
import { useTareas } from '../state/contexto'
import { StaffMarco } from './StaffMarco'

/** Cuenta del staff: sus datos, cambiar la contraseña (spec 06, P-37) y cerrar sesión. */
export function Cuenta() {
  const { usuario, cerrarSesion } = useTareas()
  if (!usuario) return null
  return (
    <StaffMarco activa="cuenta">
      <p className="kicker">Tu perfil · Staff</p>
      <h1 className="titulo-pantalla">{usuario.nombre}</h1>
      <dl className="datos">
        <dt>Correo</dt><dd>{usuario.correo}</dd>
        <dt>Teléfono</dt><dd>{usuario.telefono || 'Sin teléfono'}</dd>
        <dt>Disponibilidad</dt><dd>{franja(usuario.disponibilidad)}</dd>
      </dl>
      <a className="boton secundario" href="#/cuenta/clave">Cambiar contraseña</a>
      <button className="boton secundario" type="button" onClick={async () => { await cerrarSesion(); ir('/') }}>Cerrar sesión</button>
    </StaffMarco>
  )
}
