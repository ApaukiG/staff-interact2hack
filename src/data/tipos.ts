export type Perfil = 'admin' | 'staff'

export interface Usuario {
  id: string
  nombre: string
  correo: string
  telefono: string
  perfil: Perfil
  /** Franja diaria de disponibilidad durante el evento, en horas (p. ej. 8 a 14). */
  disponibilidad: { desde: number; hasta: number }
  /** R23: un usuario eliminado queda inactivo. */
  activo: boolean
  /** Spec 06, S-06-4: entró con la contraseña temporal y tiene que cambiarla antes de seguir. */
  debeCambiarClave: boolean
}

/** Lugar del evento (P-26). Las tareas guardan su id para que un cambio de nombre se vea en todas (R31). */
export interface Lugar {
  id: string
  nombre: string
}

export interface PasoChecklist {
  id: string
  texto: string
  hecho: boolean
}

export interface Tarea {
  id: string
  titulo: string
  lugarId: string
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

/** R17: marca «En edición» de una tarea (tabla `ediciones`). Solo la ven los administradores. */
export interface Edicion {
  tareaId: string
  /** Administrador que la está editando; vacío si nadie. */
  adminId?: string
  /** Hasta cuándo vale la marca (ISO). Pasado ese momento, la tarea queda libre (S-07-1). */
  hasta: string
}
