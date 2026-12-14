import { createContext, useContext } from 'react'
import type { CampoClave, CampoUsuario, DatosUsuario } from '../data/reglas'
import type { Edicion, Lugar, Tarea, Usuario } from '../data/tipos'

/** Datos de una tarea que envía el formulario del administrador (guardar_tarea en la base de datos). */
export interface TareaAGuardar {
  id?: string
  titulo: string
  vence: string
  lugarId: string
  urgente: boolean
  observacionesAdmin?: string
  /** Los pasos nuevos llevan id que empieza con «nuevo-»; los existentes, su id real (conservan su avance, R25). */
  pasos: { id: string; texto: string }[]
  responsables: string[]
}

export interface Contexto {
  /** Estado de la sesión: cargando la sesión guardada, sin sesión o con sesión. */
  sesion: 'cargando' | 'fuera' | 'dentro'
  /** Perfil del usuario con sesión. */
  usuario?: Usuario
  /** Si la primera carga de datos todavía no terminó. */
  cargando: boolean
  /** Mensaje si la última lectura de datos falló (sin conexión, servidor caído). */
  errorCarga?: string
  /** Vuelve a leer los datos. */
  reintentar: () => Promise<void>
  tareas: Tarea[]
  lugares: Lugar[]
  /** R17: marcas «En edición». RLS solo se las entrega al administrador. */
  ediciones: Edicion[]
  /** Perfiles que el usuario puede ver (RLS): el administrador, todos; el staff, él y sus compañeros de tarea. */
  usuarios: Usuario[]
  ahora: number
  usuarioPorId: (id: string) => Usuario | undefined
  iniciarSesion: (correo: string, clave: string) => Promise<string | undefined>
  cerrarSesion: () => Promise<void>
  /** Las acciones devuelven el mensaje de error para el usuario, o undefined si salió bien. */
  marcarPaso: (tareaId: string, pasoId: string) => Promise<string | undefined>
  finalizar: (tareaId: string, observaciones: string) => Promise<string | undefined>
  guardarTarea: (tarea: TareaAGuardar) => Promise<string | undefined>
  eliminarTarea: (tareaId: string) => Promise<string | undefined>
  /** R17. Toma o renueva la marca de edición. `ocupadaPor`: nombre del administrador que la tiene; `error`: no se pudo pedir. */
  tomarEdicion: (tareaId: string) => Promise<{ ocupadaPor?: string; error?: string }>
  /** R17, S-07-5. Suelta la marca propia al guardar o cancelar. */
  soltarEdicion: (tareaId: string) => Promise<void>
  /** R31. Devuelve el id del lugar nuevo, o el mensaje de error. */
  agregarLugar: (nombre: string) => Promise<{ id?: string; error?: string }>
  /** R31. Devuelve el mensaje de error, si lo hay. */
  renombrarLugar: (id: string, nombre: string) => Promise<string | undefined>
  /** Spec 04 · HU-04. Errores por campo (correo repetido…) o un error general. */
  crearUsuario: (datos: DatosUsuario) => Promise<{ errores?: Partial<Record<CampoUsuario, string>>; error?: string }>
  /** Spec 04 · HU-05. Devuelve el mensaje de error, si lo hay. */
  editarUsuario: (id: string, datos: DatosUsuario) => Promise<string | undefined>
  /** Spec 04 · HU-06. Devuelve el mensaje de error, si lo hay. */
  eliminarUsuario: (id: string) => Promise<{ error?: string }>
  /** Spec 06: llegó por el enlace del correo para crear una contraseña nueva. */
  recuperando: boolean
  /** Spec 06 · HU-02. Devuelve el mensaje de error de conexión, si lo hay (S-06-2: nunca dice si el correo existe). */
  pedirRecuperacion: (correo: string) => Promise<string | undefined>
  /** Spec 06: contraseña nueva por el enlace del correo o en el primer ingreso (S-06-4). */
  guardarClaveNueva: (nueva: string, yaCambiada?: boolean) => Promise<ResultadoClave>
  /** Spec 06 · HU-03: con la sesión iniciada, pidiendo la actual (S-06-3). */
  cambiarClave: (actual: string, nueva: string) => Promise<ResultadoClave>
}

/** Error de un campo de contraseña o error general. Vacío si salió bien. */
export interface ResultadoClave {
  campo?: CampoClave
  error?: string
  /** La contraseña ya cambió en Supabase Auth pero falta quitar la marca: el reintento solo hace ese paso. */
  claveCambiada?: boolean
}

export const Ctx = createContext<Contexto | null>(null)

export function useTareas() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useTareas fuera de ProveedorTareas')
  return c
}
