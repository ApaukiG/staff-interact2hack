import { useEffect, useRef, useState } from 'react'
import { edicionDeOtro, RENOVAR_EDICION_MS } from '../data/reglas'
import { useTareas } from './contexto'

/** Spec 07 · R17: en qué punto está la marca «En edición» del formulario. */
export type EstadoEdicion =
  | { tipo: 'libre' } // no hace falta marca: tarea nueva, o una que ya no se edita (R7, R16)
  | { tipo: 'pidiendo' }
  | { tipo: 'mia' }
  | { tipo: 'ocupada'; por: string } // otro administrador la tiene (S-07-2)
  | { tipo: 'perdida'; por: string } // la tenía, no se pudo renovar a tiempo y otro la tomó (S-07-4)
  | { tipo: 'sin-comprobar' } // no se pudo pedir (sin conexión): la base de datos igual protege la tarea

// Las llamadas de una misma tarea van en fila: si el formulario se cierra y se vuelve a abrir enseguida,
// el «soltar» del anterior nunca llega después del «tomar» del nuevo.
const fila = new Map<string, Promise<unknown>>()
function enFila<T>(tareaId: string, llamada: () => Promise<T>): Promise<T> {
  const r = (fila.get(tareaId) ?? Promise.resolve()).then(llamada, llamada)
  fila.set(tareaId, r.catch(() => {}))
  return r
}

/**
 * R17: toma la marca de edición de la tarea mientras el formulario está abierto, la renueva cada 30 segundos
 * (S-07-1) y la suelta al guardar, cancelar o salir (S-07-5). Si otro administrador la tiene, vuelve a pedirla
 * cuando la suelta, para que el formulario se abra solo.
 */
export function useEdicion(tareaId: string | undefined): EstadoEdicion {
  const { tomarEdicion, soltarEdicion, reintentar, ediciones, usuario, ahora } = useTareas()
  // La respuesta guarda de qué tarea es: si cambia la tarea, se vuelve a «pidiendo» sin esperar al efecto.
  const [respuesta, setRespuesta] = useState<{ id: string; estado: EstadoEdicion }>()
  const estado: EstadoEdicion = !tareaId ? { tipo: 'libre' } : respuesta?.id === tareaId ? respuesta.estado : { tipo: 'pidiendo' }

  // Las funciones del contexto cambian en cada render: se guardan en refs para no reiniciar el efecto.
  const acciones = useRef({ tomarEdicion, soltarEdicion, reintentar })
  useEffect(() => { acciones.current = { tomarEdicion, soltarEdicion, reintentar } })
  const pedir = useRef<() => void>(() => {})

  useEffect(() => {
    if (!tareaId) return
    let vivo = true
    let tengo = false
    let perdida = false
    const setEstado = (e: EstadoEdicion) => setRespuesta({ id: tareaId, estado: e })
    const tomar = () => enFila(tareaId, () => acciones.current.tomarEdicion(tareaId))
    const soltar = () => void enFila(tareaId, () => acciones.current.soltarEdicion(tareaId))

    const pedirMarca = async () => {
      if (perdida) return
      const r = await tomar()
      if (!vivo) {
        // El formulario se cerró mientras se pedía: si la marca llegó a ser nuestra, se suelta.
        if (!r.error && !r.ocupadaPor) soltar()
        return
      }
      if (r.error) {
        // Sin conexión: si ya la teníamos se sigue editando (la base de datos decide al guardar).
        if (!tengo) setRespuesta((r) => (r?.id === tareaId && r.estado.tipo === 'ocupada' ? r : { id: tareaId, estado: { tipo: 'sin-comprobar' } }))
        return
      }
      if (r.ocupadaPor) {
        if (tengo) { tengo = false; perdida = true; setEstado({ tipo: 'perdida', por: r.ocupadaPor }) } // S-07-4
        else setEstado({ tipo: 'ocupada', por: r.ocupadaPor })
        return
      }
      if (!tengo) {
        // Recién tomada: se leen los datos de nuevo para no editar una versión vieja (el otro administrador pudo guardar).
        tengo = true
        await acciones.current.reintentar()
        if (!vivo) return
      }
      setEstado({ tipo: 'mia' })
    }
    pedir.current = () => void pedirMarca()

    void pedirMarca()
    const renovar = window.setInterval(() => void pedirMarca(), RENOVAR_EDICION_MS) // S-07-1
    const alSalir = () => { if (tengo) soltar() } // S-07-5: si no alcanza, caduca
    // Si la página vuelve desde la memoria del navegador, la marca ya se soltó: se pide de nuevo.
    const alVolver = (ev: PageTransitionEvent) => { if (ev.persisted && tengo) void pedirMarca() }
    window.addEventListener('pagehide', alSalir)
    window.addEventListener('pageshow', alVolver)
    return () => {
      vivo = false
      window.clearInterval(renovar)
      window.removeEventListener('pagehide', alSalir)
      window.removeEventListener('pageshow', alVolver)
      pedir.current = () => {}
      if (tengo) soltar()
    }
  }, [tareaId])

  // Cuando el otro administrador suelta la tarea (llega en tiempo real), se vuelve a pedir sin esperar la renovación.
  const libreOtraVez = estado.tipo === 'ocupada' && !!tareaId && !edicionDeOtro(ediciones, tareaId, usuario?.id, ahora)
  useEffect(() => { if (libreOtraVez) pedir.current() }, [libreOtraVez])

  return estado
}
