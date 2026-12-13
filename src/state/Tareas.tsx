import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { PostgrestError } from '@supabase/supabase-js'
import { limpiarNombreLugar, limpiarObservaciones, validarNombreLugar } from '../data/reglas'
import type { Lugar, Perfil, Tarea, Usuario } from '../data/tipos'
import { supabase } from '../lib/supabase'
import { Ctx, type Contexto, type TareaAGuardar } from './contexto'

// ─── Filas tal como vienen de la base de datos (supabase/migrations)
interface FilaPerfil {
  id: string; nombre: string; correo: string; telefono: string; perfil: Perfil
  disponible_desde: number; disponible_hasta: number; activo: boolean
}
interface FilaTarea {
  id: string; titulo: string; vence: string; lugar_id: string; urgente: boolean
  observaciones_admin: string | null; observaciones: string | null; iniciada_en: string | null
  completada_por: string | null; completada_en: string | null; eliminada: boolean
  pasos: { id: string; orden: number; texto: string; hecho: boolean }[]
  tarea_responsables: { perfil_id: string }[]
}

const aUsuario = (f: FilaPerfil): Usuario => ({
  id: f.id, nombre: f.nombre, correo: f.correo, telefono: f.telefono, perfil: f.perfil,
  disponibilidad: { desde: f.disponible_desde, hasta: f.disponible_hasta }, activo: f.activo,
})

const aTarea = (f: FilaTarea): Tarea => ({
  id: f.id, titulo: f.titulo, vence: f.vence, lugarId: f.lugar_id, urgente: f.urgente,
  observacionesAdmin: f.observaciones_admin ?? undefined, observaciones: f.observaciones ?? undefined,
  iniciadaEn: f.iniciada_en ?? undefined, completadaPor: f.completada_por ?? undefined,
  completadaEn: f.completada_en ?? undefined, eliminada: f.eliminada,
  checklist: [...f.pasos].sort((a, b) => a.orden - b.orden).map((p) => ({ id: p.id, texto: p.texto, hecho: p.hecho })),
  responsables: f.tarea_responsables.map((r) => r.perfil_id),
})

/** Mensaje para el usuario a partir de un error de la base de datos. Nunca muestra códigos internos. */
function mensajeDe(error: PostgrestError | Error | null): string | undefined {
  if (!error) return undefined
  const e = error as PostgrestError
  if (e.code === '23505') return 'Ese lugar ya existe.'
  if (e.message?.includes('row-level security')) return 'No tienes permiso para hacer esto.'
  if (e.code === 'P0001' || e.code === '42501') return e.message // mensajes escritos en español en las funciones de la base de datos
  if (error.message?.toLowerCase().includes('fetch')) return 'No tienes conexión. Tus cambios no se guardaron.'
  return 'No se pudo guardar. Intenta de nuevo.'
}

export function ProveedorTareas({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Contexto['sesion']>('cargando')
  const [usuarioId, setUsuarioId] = useState<string>()
  const [cargando, setCargando] = useState(true)
  const [tareas, setTareas] = useState<Tarea[]>([])
  const [lugares, setLugares] = useState<Lugar[]>([])
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [ahora, setAhora] = useState(() => Date.now())

  // El reloj avanza cada segundo para el contador y los estados por tiempo.
  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  // Sesión guardada y cambios de sesión (entrar, salir, token renovado).
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUsuarioId(data.session?.user.id)
      setSesion(data.session ? 'dentro' : 'fuera')
    })
    const { data } = supabase.auth.onAuthStateChange((_evento, s) => {
      setUsuarioId(s?.user.id)
      setSesion(s ? 'dentro' : 'fuera')
      // Al salir no queda nada de la sesión anterior en pantalla.
      if (!s) { setTareas([]); setLugares([]); setUsuarios([]); setCargando(true) }
    })
    return () => data.subscription.unsubscribe()
  }, [])

  // Lee todo lo que el usuario puede ver. RLS decide qué filas llegan (R14, R18, R27).
  const cargar = useCallback(async () => {
    const [t, l, p] = await Promise.all([
      supabase.from('tareas').select('*, pasos(id, orden, texto, hecho), tarea_responsables(perfil_id)').eq('eliminada', false).order('vence'),
      supabase.from('lugares').select('id, nombre').order('creado_en'),
      supabase.from('perfiles').select('id, nombre, correo, telefono, perfil, disponible_desde, disponible_hasta, activo').order('nombre'),
    ])
    if (!t.error) setTareas((t.data as FilaTarea[]).map(aTarea))
    if (!l.error) setLugares(l.data as Lugar[])
    if (!p.error) setUsuarios((p.data as FilaPerfil[]).map(aUsuario))
    setCargando(false)
  }, [])

  // Carga al entrar y se mantiene al día en tiempo real (el tablero ve el avance del staff sin recargar).
  const espera = useRef<number | undefined>(undefined)
  useEffect(() => {
    if (sesion !== 'dentro') return
    const recargar = () => { window.clearTimeout(espera.current); espera.current = window.setTimeout(() => void cargar(), 250) }
    const canal = supabase.channel('cambios')
    for (const tabla of ['tareas', 'pasos', 'tarea_responsables', 'lugares']) {
      canal.on('postgres_changes', { event: '*', schema: 'public', table: tabla }, recargar)
    }
    // Primera carga cuando la suscripción ya escucha: así no se pierde ningún cambio entre medio.
    canal.subscribe((estado) => { if (estado === 'SUBSCRIBED' || estado === 'CHANNEL_ERROR' || estado === 'TIMED_OUT') void cargar() })
    return () => { window.clearTimeout(espera.current); void supabase.removeChannel(canal) }
  }, [sesion, cargar])

  const usuarioPorId = (id: string) => usuarios.find((u) => u.id === id)

  const valor: Contexto = {
    sesion,
    usuario: usuarioId ? usuarioPorId(usuarioId) : undefined,
    cargando,
    tareas,
    lugares,
    usuarios,
    ahora,
    usuarioPorId,

    iniciarSesion: async (correo, clave) => {
      const { error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave })
      if (!error) return undefined
      if (error.message?.toLowerCase().includes('fetch')) return 'No tienes conexión. Intenta de nuevo.'
      return 'Correo o contraseña incorrectos.'
    },
    cerrarSesion: async () => { await supabase.auth.signOut() },

    // R6, R19: el cambio se ve al instante y la base de datos lo confirma; si falla, se vuelve a leer.
    marcarPaso: async (tareaId, pasoId) => {
      const tarea = tareas.find((t) => t.id === tareaId)
      const paso = tarea?.checklist.find((p) => p.id === pasoId)
      if (!tarea || !paso || tarea.completadaPor) return undefined
      const hecho = !paso.hecho
      setTareas((ts) => ts.map((t) => t.id !== tareaId ? t : {
        ...t,
        checklist: t.checklist.map((p) => (p.id === pasoId ? { ...p, hecho } : p)),
        iniciadaEn: t.iniciadaEn ?? (hecho ? new Date().toISOString() : undefined),
      }))
      const { error } = await supabase.rpc('marcar_paso', { p_paso: pasoId, p_hecho: hecho })
      if (error) await cargar()
      return mensajeDe(error)
    },

    // R8, R9, R22, R24, R28: la base de datos valida y registra quién la completó.
    finalizar: async (tareaId, observaciones) => {
      const { error } = await supabase.rpc('finalizar_tarea', { p_tarea: tareaId, p_observaciones: limpiarObservaciones(observaciones) ?? '' })
      await cargar()
      return mensajeDe(error)
    },

    guardarTarea: async (t: TareaAGuardar) => {
      const { error } = await supabase.rpc('guardar_tarea', {
        p_id: t.id ?? null,
        p_titulo: t.titulo,
        p_vence: t.vence,
        p_lugar: t.lugarId,
        p_urgente: t.urgente,
        p_observaciones_admin: limpiarObservaciones(t.observacionesAdmin) ?? '',
        p_pasos: t.pasos.map((p) => (p.id.startsWith('nuevo-') ? { texto: p.texto } : { id: p.id, texto: p.texto })),
        p_responsables: t.responsables,
      })
      await cargar()
      return mensajeDe(error)
    },

    // R21: eliminar es lógico; RLS impide hacerlo en ejecución o completada (R7, R16).
    eliminarTarea: async (tareaId) => {
      const { data, error } = await supabase.from('tareas').update({ eliminada: true }).eq('id', tareaId).select('id')
      await cargar()
      if (!error && (!data || data.length === 0)) return 'Esta tarea está en ejecución o completada y no se puede eliminar.'
      return mensajeDe(error)
    },

    // R31: la interfaz valida para dar el mensaje al momento; la base de datos garantiza la unicidad.
    agregarLugar: async (nombre) => {
      const error = validarNombreLugar(nombre, lugares)
      if (error) return { error }
      const r = await supabase.from('lugares').insert({ nombre: limpiarNombreLugar(nombre) }).select('id').single()
      if (r.error) return { error: mensajeDe(r.error) }
      await cargar()
      return { id: r.data.id as string }
    },
    renombrarLugar: async (id, nombre) => {
      const error = validarNombreLugar(nombre, lugares, id)
      if (error) return error
      const r = await supabase.from('lugares').update({ nombre: limpiarNombreLugar(nombre) }).eq('id', id)
      await cargar()
      return mensajeDe(r.error)
    },
  }

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}
