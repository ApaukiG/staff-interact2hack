import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { tareasDemo, USUARIOS } from '../data/demo'
import type { Tarea } from '../data/tipos'

interface Contexto {
  tareas: Tarea[]
  ahora: number
  usuarioId: string
  setUsuarioId: (id: string) => void
  marcarPaso: (tareaId: string, pasoId: string) => void
  finalizar: (tareaId: string, observaciones: string) => void
  guardarTarea: (tarea: Tarea) => void
  eliminarTarea: (tareaId: string) => void
}

const Ctx = createContext<Contexto | null>(null)

export function ProveedorTareas({ children }: { children: ReactNode }) {
  const [tareas, setTareas] = useState<Tarea[]>(tareasDemo)
  const [ahora, setAhora] = useState(Date.now())
  const [usuarioId, setUsuarioId] = useState(USUARIOS[1].id)

  // El reloj avanza cada segundo para el contador y los estados por tiempo.
  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const actualizar = (id: string, cambio: (t: Tarea) => Tarea) =>
    setTareas((ts) => ts.map((t) => (t.id === id ? cambio(t) : t)))

  const valor: Contexto = {
    tareas,
    ahora,
    usuarioId,
    setUsuarioId,
    marcarPaso: (tareaId, pasoId) =>
      actualizar(tareaId, (t) => ({
        ...t,
        checklist: t.checklist.map((p) => (p.id === pasoId ? { ...p, hecho: !p.hecho } : p)),
      })),
    finalizar: (tareaId, observaciones) =>
      actualizar(tareaId, (t) =>
        t.checklist.every((p) => p.hecho) // R8
          ? { ...t, completadaPor: usuarioId, completadaEn: new Date().toISOString(), observaciones: observaciones.trim() || undefined } // R22, R24
          : t,
      ),
    guardarTarea: (tarea) =>
      setTareas((ts) => (ts.some((t) => t.id === tarea.id) ? ts.map((t) => (t.id === tarea.id ? tarea : t)) : [...ts, tarea])),
    eliminarTarea: (tareaId) => actualizar(tareaId, (t) => ({ ...t, eliminada: true })), // R21
  }

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export function useTareas() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useTareas fuera de ProveedorTareas')
  return c
}

export const usuarioPorId = (id: string) => USUARIOS.find((u) => u.id === id)
