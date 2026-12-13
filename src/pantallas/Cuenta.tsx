import { franja } from '../data/reglas'
import { ir } from '../state/ruta'
import { useTareas } from '../state/contexto'
import { StaffMarco } from './StaffMarco'

/** Cuenta del staff: sus datos y cerrar sesión (P-37). Cambiar la contraseña llega en la spec 05. */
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
      <button className="boton secundario" type="button" aria-disabled="true" aria-describedby="nota-clave">Cambiar contraseña</button>
      <p id="nota-clave" className="pequeno suave motivo">Todavía no está disponible.</p>
      <button className="boton secundario" type="button" onClick={async () => { await cerrarSesion(); ir('/') }}>Cerrar sesión</button>
    </StaffMarco>
  )
}
