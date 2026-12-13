import { createContext, useContext } from 'react'
import type { Tarea } from '../data/tipos'

export interface Contexto {
  tareas: Tarea[]
  ahora: number
  usuarioId: string
  setUsuarioId: (id: string) => void
  marcarPaso: (tareaId: string, pasoId: string) => void
  finalizar: (tareaId: string, observaciones: string) => void
  guardarTarea: (tarea: Tarea) => void
  eliminarTarea: (tareaId: string) => void
}

export const Ctx = createContext<Contexto | null>(null)

export function useTareas() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useTareas fuera de ProveedorTareas')
  return c
}
