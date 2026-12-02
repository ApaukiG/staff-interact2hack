export type Perfil = 'admin' | 'staff'

export interface Usuario {
  id: string
  nombre: string
  correo: string
  telefono: string
  perfil: Perfil
  /** Franja de disponibilidad como texto, p. ej. «Vie 08:00–14:00». */
  disponibilidad: string
}

export interface PasoChecklist {
  id: string
  texto: string
  hecho: boolean
}

export interface Tarea {
  id: string
  titulo: string
  lugar: string
  /** Fecha y hora de vencimiento (ISO). */
  vence: string
  responsables: string[]
  checklist: PasoChecklist[]
  urgente: boolean
  observaciones?: string
  /** Id del usuario que la completó (R24). */
  completadaPor?: string
  completadaEn?: string
  eliminada?: boolean
}

/** Ciclo de la tarea que muestra la insignia (DESIGN.md §5.1). */
export type Estado = 'no-asignada' | 'pendiente' | 'ejecucion' | 'vencida' | 'completada'
