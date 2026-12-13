import { useEffect, useState, type ReactNode } from 'react'
import { tareasDemo, USUARIOS } from '../data/demo'
import { limpiarObservaciones } from '../data/reglas'
import type { Tarea } from '../data/tipos'
import { Ctx, type Contexto } from './contexto'

export function ProveedorTareas({ children }: { children: ReactNode }) {
  const [tareas, setTareas] = useState<Tarea[]>(tareasDemo)
  const [ahora, setAhora] = useState(() => Date.now())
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
      actualizar(tareaId, (t) => {
        if (t.completadaPor) return t
        const checklist = t.checklist.map((p) => (p.id === pasoId ? { ...p, hecho: !p.hecho } : p))
        // R6: el primer paso marcado inicia la ejecución y no se revierte (R7, R19).
        const iniciadaEn = t.iniciadaEn ?? (checklist.some((p) => p.hecho) ? new Date().toISOString() : undefined)
        return { ...t, checklist, iniciadaEn }
      }),
    finalizar: (tareaId, observaciones) =>
      actualizar(tareaId, (t) =>
        t.checklist.every((p) => p.hecho) // R8
          ? { ...t, completadaPor: usuarioId, completadaEn: new Date().toISOString(), observaciones: limpiarObservaciones(observaciones) } // R22, R24
          : t,
      ),
    guardarTarea: (tarea) =>
      setTareas((ts) => (ts.some((t) => t.id === tarea.id) ? ts.map((t) => (t.id === tarea.id ? tarea : t)) : [...ts, tarea])),
    eliminarTarea: (tareaId) => actualizar(tareaId, (t) => ({ ...t, eliminada: true })), // R21
  }

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}
