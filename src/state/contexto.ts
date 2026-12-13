import { createContext, useContext } from 'react'
import type { Lugar, Tarea } from '../data/tipos'

export interface Contexto {
  tareas: Tarea[]
  lugares: Lugar[]
  ahora: number
  usuarioId: string
  setUsuarioId: (id: string) => void
  marcarPaso: (tareaId: string, pasoId: string) => void
  finalizar: (tareaId: string, observaciones: string) => void
  guardarTarea: (tarea: Tarea) => void
  eliminarTarea: (tareaId: string) => void
  /** R31. Devuelve el id del lugar nuevo, o el mensaje de error. */
  agregarLugar: (nombre: string) => { id?: string; error?: string }
  /** R31. Devuelve el mensaje de error, si lo hay. */
  renombrarLugar: (id: string, nombre: string) => string | undefined
}

export const Ctx = createContext<Contexto | null>(null)

export function useTareas() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useTareas fuera de ProveedorTareas')
  return c
}
