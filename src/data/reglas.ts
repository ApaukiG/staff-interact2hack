import type { Estado, Tarea } from './tipos'

/** Minutos que faltan para el vencimiento (negativo si ya venció). */
export const minutosRestantes = (t: Tarea, ahora: number) =>
  Math.floor((new Date(t.vence).getTime() - ahora) / 60_000)

/** R4, R5, R6, R11 y completada. */
export function estadoDe(t: Tarea, ahora: number): Estado {
  if (t.completadaPor) return 'completada'
  if (new Date(t.vence).getTime() <= ahora) return 'vencida' // R11
  if (t.checklist.some((p) => p.hecho)) return 'ejecucion' // R6
  if (t.responsables.length === 0 && !t.urgente) return 'no-asignada' // R4
  return 'pendiente' // R5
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
