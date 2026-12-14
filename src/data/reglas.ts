import type { Edicion, Estado, Lugar, Perfil, Tarea, Usuario } from './tipos'

/** Minutos que faltan para el vencimiento (negativo si ya venció). */
export const minutosRestantes = (t: Tarea, ahora: number) =>
  Math.floor((new Date(t.vence).getTime() - ahora) / 60_000)

/** R4, R5, R6, R11 y completada. */
export function estadoDe(t: Tarea, ahora: number): Estado {
  if (t.completadaPor) return 'completada'
  if (new Date(t.vence).getTime() <= ahora) return 'vencida' // R11
  if (t.iniciadaEn) return 'ejecucion' // R6: desde el primer paso marcado, aunque luego se desmarque
  if (t.responsables.length === 0 && !t.urgente) return 'no-asignada' // R4
  return 'pendiente' // R5
}

/** R7, R25: una tarea vencida que ya empezó solo cambia su vencimiento y sus responsables, y no se elimina. */
export const soloReasignable = (t: Tarea, ahora: number) => estadoDe(t, ahora) === 'vencida' && !!t.iniciadaEn

/** S-07-1: el formulario renueva la marca de edición cada 30 segundos; la base de datos la da por 90. */
export const RENOVAR_EDICION_MS = 30_000

/** R17: la marca de otro administrador sobre esta tarea, si sigue vigente. La propia no cuenta. */
export function edicionDeOtro(ediciones: Edicion[], tareaId: string, yoId: string | undefined, ahora: number): Edicion | undefined {
  return ediciones.find((e) => e.tareaId === tareaId && !!e.adminId && e.adminId !== yoId && new Date(e.hasta).getTime() > ahora)
}

/** R12: falta menos de 1 hora y no está completada. */
export const porVencer = (t: Tarea, ahora: number) => {
  const min = minutosRestantes(t, ahora)
  return !t.completadaPor && min >= 0 && min < 60
}

export const ETIQUETA_ESTADO: Record<Estado, string> = {
  'no-asignada': 'No asignada',
  pendiente: 'Pendiente',
  ejecucion: 'En ejecución',
  vencida: 'Vencida',
  completada: 'Completada',
}

/** R14 + R18: el staff ve sus tareas y las urgentes. */
export const visibleParaStaff = (t: Tarea, usuarioId: string) =>
  !t.eliminada && (t.responsables.includes(usuarioId) || t.urgente)

/** C-2: la tarea en ejecución; si no hay, la que vence primero (vencidas antes). */
export function tareaSenal(tareas: Tarea[], ahora: number): Tarea | undefined {
  const abiertas = tareas.filter((t) => !t.completadaPor)
  const enEjecucion = abiertas.find((t) => estadoDe(t, ahora) === 'ejecucion')
  if (enEjecucion) return enEjecucion
  return [...abiertas].sort((a, b) => a.vence.localeCompare(b.vence))[0]
}

export const hora = (iso: string) =>
  new Date(iso).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit', hour12: false })

const mismoDia = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

/**
 * Hora de vencimiento para mostrar. El evento dura varios días: si no es hoy,
 * va con el día de la semana («Sáb 09:00») para no confundirla con una de hoy.
 */
export function cuando(iso: string, ahora: number) {
  const d = new Date(iso)
  if (mismoDia(d, new Date(ahora))) return hora(iso)
  const dia = d.toLocaleDateString('es-EC', { weekday: 'short' }).replace('.', '')
  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)} ${hora(iso)}`
}

/** R31: nombre de lugar sin espacios en los extremos ni espacios dobles. Así se guarda. */
export const limpiarNombreLugar = (nombre: string) => nombre.trim().replace(/\s+/g, ' ')

// Para comparar: sin mayúsculas, sin tildes y sin espacios dobles («Salon  azul» = «Salón Azul»).
const claveLugar = (nombre: string) =>
  limpiarNombreLugar(nombre).toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu, '')

/** R31: el nombre de un lugar no puede estar vacío ni repetirse. */
export function validarNombreLugar(nombre: string, lugares: Lugar[], idPropio?: string): string | undefined {
  if (!limpiarNombreLugar(nombre)) return 'Escribe el nombre del lugar.'
  const clave = claveLugar(nombre)
  if (lugares.some((l) => l.id !== idPropio && claveLugar(l.nombre) === clave)) return 'Ese lugar ya existe.'
  return undefined
}

/** P-26: el lugar de una tarea tiene que ser uno de la lista. */
export const lugarValido = (lugares: Lugar[], id: string) => lugares.some((l) => l.id === id)

/** Nombre que se muestra para el lugar de una tarea. Si el id no existe, lo dice en lugar de fallar. */
export const nombreLugar = (lugares: Lugar[], id: string) => lugares.find((l) => l.id === id)?.nombre ?? 'Lugar no encontrado'

/** R22, R30: las observaciones son opcionales; vacías o solo con espacios no se guardan. */
export const limpiarObservaciones = (texto?: string) => texto?.trim() || undefined

/** «Faltan 12 min», «Falta 1 min» o «Falta menos de 1 min». */
export const textoFaltan = (min: number) =>
  min < 1 ? 'Falta menos de 1 min' : min === 1 ? 'Falta 1 min' : `Faltan ${min} min`

const dos = (n: number) => String(n).padStart(2, '0')
export const franja = (f: { desde: number; hasta: number }) =>
  f.desde === 0 && f.hasta === 24 ? 'Todo el día' : `${dos(f.desde)}:00–${dos(f.hasta)}:00`

/**
 * R15 + supuesto del PRD §8: la disponibilidad se compara con la hora de vencimiento,
 * porque la tarea no tiene hora de inicio.
 */
export const disponibleA = (f: { desde: number; hasta: number }, venceIso: string) => {
  // Hora de Ecuador, igual que la validación de la base de datos (validar_responsable).
  const h = Number(new Intl.DateTimeFormat('es-EC', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Guayaquil' }).format(new Date(venceIso)))
  return h >= f.desde && h < f.hasta
}

/** Grupos del tablero en el orden de R13 (+ Pendientes, supuesto S-D4). */
export type Grupo = 'vencidas' | 'por-vencer' | 'ejecucion' | 'sin-asignar' | 'pendientes' | 'completadas'

export const GRUPOS: { id: Grupo; nombre: string }[] = [
  { id: 'vencidas', nombre: 'Vencidas' },
  { id: 'por-vencer', nombre: 'Por vencer' },
  { id: 'ejecucion', nombre: 'En ejecución' },
  { id: 'sin-asignar', nombre: 'Sin asignar' },
  { id: 'pendientes', nombre: 'Pendientes' },
  { id: 'completadas', nombre: 'Completadas' },
]

export function grupoDe(t: Tarea, ahora: number): Grupo {
  const e = estadoDe(t, ahora)
  if (e === 'completada') return 'completadas'
  if (e === 'vencida') return 'vencidas'
  if (porVencer(t, ahora)) return 'por-vencer' // 7.14: en ejecución o pendiente con < 1 h
  if (e === 'ejecucion') return 'ejecucion'
  if (e === 'no-asignada') return 'sin-asignar'
  return 'pendientes'
}

// ─── Spec 04 · Gestión de usuarios

/** Datos del formulario de usuario. La contraseña temporal solo va al crear. */
export interface DatosUsuario {
  nombre: string
  correo: string
  telefono: string
  perfil: Perfil
  desde: number
  hasta: number
  clave?: string
}

export type CampoUsuario = 'nombre' | 'correo' | 'telefono' | 'perfil' | 'disponibilidad' | 'clave'

/** S-04-2 y S-04-7. Mismos valores en la función de servidor (supabase/functions/usuarios): si cambias uno, cambia el otro. */
export const LARGO_MINIMO_CLAVE = 8
export const LARGO_MAXIMO_NOMBRE = 80
export const LARGO_MAXIMO_TELEFONO = 20

/**
 * S-04-8: celular de Ecuador (09 y 8 dígitos más) o número con «+» y código de país (8 a 15 dígitos),
 * para staff que venga de otro país. Espacios, guiones y paréntesis se ignoran. Mismo patrón en la función de servidor.
 */
export const PATRON_TELEFONO = /^(09\d{8}|\+\d{8,15})$/
/** Quita espacios, guiones y paréntesis del teléfono (S-04-8). */
export const limpiarTelefono = (t: string) => t.replace(/[\s\-()]/g, '')
export const telefonoValido = (t: string) => PATRON_TELEFONO.test(limpiarTelefono(t))
export const ERROR_TELEFONO = 'Escribe un celular que empiece con 09 (10 dígitos) o un número con + y el código de país.'

// Dominio con partes separadas por un solo punto y sin punto al final («gmail.com.» no vale).
// Mismo patrón en la función de servidor (supabase/functions/usuarios).
export const PATRON_CORREO = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/
const correoValido = (c: string) => PATRON_CORREO.test(c.trim())

/**
 * S-04-1, S-04-2, S-04-7, S-04-8 y HU-04. Mismo criterio que la función de servidor `usuarios`, que vuelve a validar.
 * Al crear, el correo no puede repetirse, ni siquiera con un usuario eliminado (sigue registrado, R23).
 */
export function validarUsuario(d: DatosUsuario, usuarios: Usuario[], nuevo: boolean): Partial<Record<CampoUsuario, string>> {
  const e: Partial<Record<CampoUsuario, string>> = {}
  if (!d.nombre.trim()) e.nombre = 'Escribe el nombre.'
  else if (d.nombre.trim().length > LARGO_MAXIMO_NOMBRE) e.nombre = `El nombre puede tener hasta ${LARGO_MAXIMO_NOMBRE} caracteres.`
  if (nuevo) {
    if (!correoValido(d.correo)) e.correo = 'Escribe un correo válido.'
    else if (usuarios.some((u) => u.correo.toLowerCase() === d.correo.trim().toLowerCase())) e.correo = 'Ya existe un usuario con ese correo'
  }
  if (!d.telefono.trim()) e.telefono = 'Escribe el teléfono.'
  else if (d.telefono.trim().length > LARGO_MAXIMO_TELEFONO) e.telefono = `El teléfono puede tener hasta ${LARGO_MAXIMO_TELEFONO} caracteres.`
  else if (!telefonoValido(d.telefono)) e.telefono = ERROR_TELEFONO
  if (d.perfil !== 'admin' && d.perfil !== 'staff') e.perfil = 'Elige un perfil.' // R2
  if (d.hasta <= d.desde) e.disponibilidad = 'La hora final tiene que ser después de la inicial.'
  if (nuevo && (d.clave ?? '').length < LARGO_MINIMO_CLAVE) e.clave = `La contraseña temporal necesita al menos ${LARGO_MINIMO_CLAVE} caracteres.`
  // S-05-4: WhatsApp convierte *texto*, _texto_, ~texto~ y `texto` en formato y borra esos signos.
  else if (nuevo && /^[*_~`]|[*_~`]$/.test(d.clave ?? '')) e.clave = 'La contraseña no puede empezar ni terminar con *, _, ~ o `, porque WhatsApp le cambia el formato.'
  return e
}

/**
 * Motivo por el que no se puede eliminar a un usuario, o undefined si se puede.
 * A3-06: nadie se elimina a sí mismo. S-04-5, R7: no se elimina a quien ejecuta una tarea.
 * La base de datos vuelve a comprobarlo (desactivar_usuario).
 */
export function motivoParaNoEliminar(u: Usuario, miId: string | undefined, tareas: Tarea[]): string | undefined {
  if (u.id === miId) return 'No puedes eliminarte a ti mismo.'
  const enEjecucion = tareas.find((t) => t.responsables.includes(u.id) && t.iniciadaEn && !t.completadaPor && !t.eliminada)
  if (enEjecucion) return `${u.nombre} está ejecutando «${enEjecucion.titulo}». Espera a que termine antes de eliminar su usuario.`
  return undefined
}

/** Opciones de hora para la disponibilidad: «Desde» de 00:00 a 23:00 y «Hasta» de 01:00 a 24:00. */
export const HORAS_DESDE = Array.from({ length: 24 }, (_, h) => h)
export const HORAS_HASTA = Array.from({ length: 24 }, (_, h) => h + 1)
export const textoHora = (h: number) => `${dos(h)}:00`

// ─── Spec 06 · Contraseñas

export type CampoClave = 'actual' | 'nueva' | 'repetida'

/** S-06-5: al menos 8 caracteres (S-04-2), escrita igual dos veces y, si se pide la actual, distinta de ella. */
export function validarClaveNueva(d: { actual?: string; nueva: string; repetida: string }, pideActual: boolean): Partial<Record<CampoClave, string>> {
  const e: Partial<Record<CampoClave, string>> = {}
  if (pideActual && !d.actual) e.actual = 'Escribe tu contraseña actual.' // S-06-3
  if (d.nueva.length < LARGO_MINIMO_CLAVE) e.nueva = `La contraseña nueva necesita al menos ${LARGO_MINIMO_CLAVE} caracteres.`
  else if (!d.nueva.trim()) e.nueva = 'La contraseña no puede ser solo espacios.'
  else if (pideActual && d.nueva === d.actual) e.nueva = 'La contraseña nueva tiene que ser distinta de la actual.'
  if (!e.nueva && d.repetida !== d.nueva) e.repetida = 'Las contraseñas no coinciden.'
  return e
}

// ─── Spec 05 · Mensaje con las credenciales (P-18)

/** P-18: texto que el administrador envía al usuario nuevo. S-05-3: `url` es la dirección de la app en uso. */
export function mensajeCredenciales(d: { nombre: string; correo: string; clave: string; url: string }): string {
  const primerNombre = d.nombre.trim().split(/\s+/)[0]
  return [
    `Hola, ${primerNombre}. Ya tienes tu cuenta del staff del Interact2Hack.`,
    `Ingresa a: ${d.url}`,
    `Correo: ${d.correo.trim().toLowerCase()}`,
    `Contraseña temporal: ${d.clave}`,
    'No compartas tu contraseña con nadie.',
  ].join('\n')
}

/**
 * S-05-2: enlace de WhatsApp al número del usuario con el mensaje escrito. Un celular de Ecuador (09…)
 * pasa a 593 9…; un número con «+» va sin el «+», y «+593 0…» sin el 0 de marcación nacional.
 * Si el número no cumple S-04-8, undefined.
 * S-05-6 (riesgo aceptado): el mensaje, con la contraseña, va en la dirección del enlace y queda en el historial del navegador.
 */
export function enlaceWhatsApp(telefono: string, texto: string): string | undefined {
  const t = limpiarTelefono(telefono)
  if (!PATRON_TELEFONO.test(t)) return undefined
  const numero = t.startsWith('09') ? `593${t.slice(1)}` : t.slice(1).replace(/^5930/, '593')
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`
}
