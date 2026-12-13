import { useEffect, useState } from 'react'
import { Aviso } from './components/Aviso'
import { EstadoCargando } from './components/EstadoCargando'
import { CambiarClave } from './pantallas/CambiarClave'
import { Cuenta } from './pantallas/Cuenta'
import { DetalleTarea } from './pantallas/DetalleTarea'
import { FormTarea } from './pantallas/FormTarea'
import { FormUsuario } from './pantallas/FormUsuario'
import { Historial } from './pantallas/Historial'
import { Inicio } from './pantallas/Inicio'
import { MisTareas } from './pantallas/MisTareas'
import { NuevaClave } from './pantallas/NuevaClave'
import { Recuperar } from './pantallas/Recuperar'
import { Tablero } from './pantallas/Tablero'
import { Usuarios } from './pantallas/Usuarios'
import { useTareas } from './state/contexto'
import { ir, useRuta } from './state/ruta'
import { ProveedorTareas } from './state/Tareas'
import './styles/componentes.css'

/** Lleva a la pantalla de inicio del perfil cuando la ruta no le corresponde. */
function Redirigir({ a }: { a: string }) {
  useEffect(() => { ir(a) }, [a])
  return null
}

/** Error al leer los datos, con la opción de volver a intentar. */
function ErrorCarga({ mensaje }: { mensaje: string }) {
  const { reintentar } = useTareas()
  const [ocupado, setOcupado] = useState(false)
  const intentar = async () => { setOcupado(true); await reintentar(); setOcupado(false) }
  return (
    <Aviso tipo="error">
      <p>{mensaje}</p>
      <button type="button" className="boton secundario" onClick={() => void intentar()} disabled={ocupado}>
        {ocupado ? 'Cargando…' : 'Reintentar'}
      </button>
    </Aviso>
  )
}

function Pantalla() {
  const { errorCarga, usuario } = useTareas()
  // Si ya hay datos en pantalla, el error queda arriba sin taparlos; si no, ocupa la pantalla.
  if (errorCarga && !usuario) return <main className="movil movil-cuerpo"><ErrorCarga mensaje={errorCarga} /></main>
  return (
    <>
      {errorCarga && <div className="aviso-fijo"><ErrorCarga mensaje={errorCarga} /></div>}
      <Rutas />
    </>
  )
}

function Rutas() {
  const ruta = useRuta()
  const { sesion, usuario, cargando, cerrarSesion, recuperando } = useTareas()

  if (sesion === 'cargando') return <main className="movil movil-cuerpo"><EstadoCargando /></main>
  // Spec 06 · HU-02. Un enlace vencido o ya usado vuelve con «error_code=…» en el hash, haya sesión o no.
  if (ruta.includes('error_code=')) return <Recuperar vencido />
  if (sesion === 'fuera') {
    if (ruta === '/') return <Inicio />
    if (ruta === '/recuperar') return <Recuperar />
    return <Redirigir a="/" />
  }
  if (!usuario || !usuario.activo) {
    if (cargando) return <main className="movil movil-cuerpo"><EstadoCargando /></main>
    // R23: un usuario desactivado no ve nada.
    return (
      <main className="movil movil-cuerpo">
        <Aviso tipo="error">Tu cuenta no está activa. Habla con el organizador del evento.</Aviso>
        <button type="button" className="boton secundario" onClick={() => void cerrarSesion()}>Cerrar sesión</button>
      </main>
    )
  }

  // Spec 06: llegó por el enlace del correo; crea su contraseña nueva antes que nada (después de R23).
  if (recuperando) return <NuevaClave modo="recuperacion" />
  // Spec 06, S-06-4: con la contraseña temporal no se ve ninguna otra pantalla hasta cambiarla.
  if (usuario.debeCambiarClave) return <NuevaClave modo="primer-ingreso" />
  if (ruta === '/cuenta/clave') return <CambiarClave />

  let m: RegExpMatchArray | null
  if (usuario.perfil === 'admin') {
    if ((m = ruta.match(/^\/admin\/tarea\/(.+)$/))) return <FormTarea key={m[1]} id={m[1]} />
    if (ruta === '/admin/nueva') return <FormTarea key="nueva" />
    // Spec 04 · Gestión de usuarios
    if (ruta === '/admin/usuarios') return <Usuarios />
    if (ruta === '/admin/usuarios/nuevo') return <FormUsuario key="nuevo" />
    if ((m = ruta.match(/^\/admin\/usuario\/(.+)$/))) return <FormUsuario key={m[1]} id={m[1]} />
    if (ruta === '/admin') return <Tablero />
    return <Redirigir a="/admin" />
  }

  if ((m = ruta.match(/^\/tarea\/(.+)$/))) return <DetalleTarea id={m[1]} />
  if (ruta === '/tareas') return <MisTareas />
  if (ruta === '/historial') return <Historial />
  if (ruta === '/cuenta') return <Cuenta />
  return <Redirigir a="/tareas" />
}

export default function App() {
  return (
    <ProveedorTareas>
      <Pantalla />
    </ProveedorTareas>
  )
}
