export type Perfil = 'admin' | 'staff'

export interface Usuario {
  id: string
  nombre: string
  correo: string
  telefono: string
  perfil: Perfil
  /** Franja diaria de disponibilidad durante el evento, en horas (p. ej. 8 a 14). */
  disponibilidad: { desde: number; hasta: number }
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
  /** Momento en que el staff marcó el primer paso (R6). Una vez iniciada, sigue en ejecución aunque se desmarquen pasos. */
  iniciadaEn?: string
  /** Observaciones del staff al completar (R22). */
  observaciones?: string
  /** Observaciones del organizador para el staff, escritas al crear o editar (R30). */
  observacionesAdmin?: string
  /** Id del usuario que la completó (R24). */
  completadaPor?: string
  completadaEn?: string
  eliminada?: boolean
}

/** Ciclo de la tarea que muestra la insignia (DESIGN.md §5.1). */
export type Estado = 'no-asignada' | 'pendiente' | 'ejecucion' | 'vencida' | 'completada'
