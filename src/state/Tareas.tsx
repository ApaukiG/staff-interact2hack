import { useEffect, useState, type ReactNode } from 'react'
import { lugaresDemo, tareasDemo, USUARIOS } from '../data/demo'
import { limpiarNombreLugar, limpiarObservaciones, validarNombreLugar } from '../data/reglas'
import type { Lugar, Tarea } from '../data/tipos'
import { Ctx, type Contexto } from './contexto'

let siguienteLugar = 0

export function ProveedorTareas({ children }: { children: ReactNode }) {
  const [tareas, setTareas] = useState<Tarea[]>(tareasDemo)
  const [lugares, setLugares] = useState<Lugar[]>(lugaresDemo)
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
    lugares,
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
    // R31: las tareas guardan el id del lugar, así que renombrar no toca las tareas.
    agregarLugar: (nombre) => {
      const error = validarNombreLugar(nombre, lugares)
      if (error) return { error }
      const id = `l-nuevo-${++siguienteLugar}`
      setLugares((ls) => [...ls, { id, nombre: limpiarNombreLugar(nombre) }])
      return { id }
    },
    renombrarLugar: (id, nombre) => {
      const error = validarNombreLugar(nombre, lugares, id)
      if (error) return error
      setLugares((ls) => ls.map((l) => (l.id === id ? { ...l, nombre: limpiarNombreLugar(nombre) } : l)))
      return undefined
    },
  }

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}
