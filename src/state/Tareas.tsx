import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { FunctionsFetchError, isAuthRetryableFetchError, type PostgrestError } from '@supabase/supabase-js'
import { limpiarNombreLugar, limpiarObservaciones, validarNombreLugar, type CampoUsuario } from '../data/reglas'
import type { Edicion, Lugar, Perfil, Tarea, Usuario } from '../data/tipos'
import { llegoPorRecuperacion, recordarRecuperando, supabase } from '../lib/supabase'
import { Ctx, type Contexto, type ResultadoClave, type TareaAGuardar } from './contexto'

// ─── Filas tal como vienen de la base de datos (supabase/migrations)
interface FilaPerfil {
  id: string; nombre: string; correo: string; telefono: string; perfil: Perfil
  disponible_desde: number; disponible_hasta: number; activo: boolean; debe_cambiar_clave: boolean
}
interface FilaTarea {
  id: string; titulo: string; vence: string; lugar_id: string; urgente: boolean
  observaciones_admin: string | null; observaciones: string | null; iniciada_en: string | null
  completada_por: string | null; completada_en: string | null; eliminada: boolean
  pasos: { id: string; orden: number; texto: string; hecho: boolean }[]
  tarea_responsables: { perfil_id: string }[]
}
interface FilaEdicion { tarea_id: string; admin_id: string | null; hasta: string }

const aUsuario = (f: FilaPerfil): Usuario => ({
  id: f.id, nombre: f.nombre, correo: f.correo, telefono: f.telefono, perfil: f.perfil,
  disponibilidad: { desde: f.disponible_desde, hasta: f.disponible_hasta }, activo: f.activo,
  debeCambiarClave: f.debe_cambiar_clave,
})

const aTarea = (f: FilaTarea): Tarea => ({
  id: f.id, titulo: f.titulo, vence: f.vence, lugarId: f.lugar_id, urgente: f.urgente,
  observacionesAdmin: f.observaciones_admin ?? undefined, observaciones: f.observaciones ?? undefined,
  iniciadaEn: f.iniciada_en ?? undefined, completadaPor: f.completada_por ?? undefined,
  completadaEn: f.completada_en ?? undefined, eliminada: f.eliminada,
  checklist: [...f.pasos].sort((a, b) => a.orden - b.orden).map((p) => ({ id: p.id, texto: p.texto, hecho: p.hecho })),
  responsables: f.tarea_responsables.map((r) => r.perfil_id),
})

const aEdicion = (f: FilaEdicion): Edicion => ({ tareaId: f.tarea_id, adminId: f.admin_id ?? undefined, hasta: f.hasta })

/** Respuesta de la función de servidor `usuarios` (supabase/functions/usuarios). */
interface RespuestaUsuarios { errores?: Partial<Record<CampoUsuario, string>>; error?: string }

/** Llama a la función `usuarios` y devuelve su respuesta, también cuando responde con un error (400, 403, 409…). */
async function llamarUsuarios(cuerpo: Record<string, unknown>): Promise<RespuestaUsuarios> {
  const { data, error } = await supabase.functions.invoke<RespuestaUsuarios>('usuarios', { body: cuerpo })
  if (!error) return data ?? {}
  if (error instanceof FunctionsFetchError) return { error: 'No tienes conexión. Tus cambios no se guardaron.' }
  try {
    const r = await (error.context as Response).json() as RespuestaUsuarios
    if (r.errores || r.error) return r
  } catch { /* la respuesta no era JSON */ }
  return { error: 'No se pudo completar. Intenta de nuevo en un momento.' }
}

/**
 * Error de red (sin conexión o servidor caído). Chrome dice «Failed to fetch», Safari «Load failed» y Firefox
 * «NetworkError»; Supabase Auth además marca sus 502/503/504 como reintentables (revisión de la spec 06, hallazgo 4).
 */
function sinConexion(error: unknown): boolean {
  if (isAuthRetryableFetchError(error)) return true
  const m = (error as { message?: string } | null)?.message ?? ''
  return /fetch|load failed|networkerror|network request failed/i.test(m)
}

/** Spec 06: mensaje para el usuario a partir de un error de Supabase Auth al guardar una contraseña. */
function errorDeClave(error: { code?: string; message?: string; status?: number }): ResultadoClave {
  if (error.code === 'same_password') return { campo: 'nueva', error: 'La contraseña nueva tiene que ser distinta de la actual.' }
  if (error.code === 'weak_password') return { campo: 'nueva', error: 'Esa contraseña es muy débil. Usa otra más larga.' }
  if (sinConexion(error)) return { error: 'No tienes conexión. Tu contraseña no cambió.' }
  if (error.status === 401 || error.code === 'session_not_found') return { error: 'Tu sesión venció. Pide un enlace nuevo o vuelve a entrar.' }
  return { error: 'No se pudo cambiar la contraseña. Intenta de nuevo en un momento.' }
}

/** Mensaje para el usuario a partir de un error de la base de datos. Nunca muestra códigos internos. */
function mensajeDe(error: PostgrestError | Error | null): string | undefined {
  if (!error) return undefined
  const e = error as PostgrestError
  if (e.code === '23505') return 'Ese lugar ya existe.'
  // Bloqueos de RLS o de permisos por columna: el mensaje de Postgres viene en inglés y no se muestra.
  if (e.message?.includes('row-level security') || e.message?.includes('permission denied')) return 'No tienes permiso para hacer esto.'
  if (e.code === 'P0001') return e.message // mensajes escritos en español en las funciones de la base de datos
  if (sinConexion(error)) return 'No tienes conexión. Tus cambios no se guardaron.'
  return 'No se pudo guardar. Intenta de nuevo.'
}

export function ProveedorTareas({ children }: { children: ReactNode }) {
  const [recuperando, setRecuperando] = useState(llegoPorRecuperacion) // Spec 06
  const [sesion, setSesion] = useState<Contexto['sesion']>('cargando')
  const [usuarioId, setUsuarioId] = useState<string>()
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState<string>()
  const [tareas, setTareas] = useState<Tarea[]>([])
  const [lugares, setLugares] = useState<Lugar[]>([])
  const [ediciones, setEdiciones] = useState<Edicion[]>([]) // R17
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [ahora, setAhora] = useState(() => Date.now())

  // El reloj avanza cada segundo para el contador y los estados por tiempo.
  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  // Cada usuario con sesión tiene su número: una carga que termina después de cambiar de usuario se descarta.
  const generacion = useRef(0)
  const usuarioActual = useRef<string | undefined>(undefined)

  // Sesión guardada y cambios de sesión (entrar, salir, token renovado).
  useEffect(() => {
    const cambiarUsuario = (id: string | undefined) => {
      if (usuarioActual.current !== id) { usuarioActual.current = id; generacion.current += 1 }
      setUsuarioId(id)
    }
    supabase.auth.getSession().then(({ data }) => {
      cambiarUsuario(data.session?.user.id)
      setSesion(data.session ? 'dentro' : 'fuera')
    })
    const { data } = supabase.auth.onAuthStateChange((evento, s) => {
      // Spec 06: entró por el enlace del correo; al cerrar sesión, se olvida.
      if (evento === 'PASSWORD_RECOVERY') { setRecuperando(true); recordarRecuperando(true) }
      if (!s) { setRecuperando(false); recordarRecuperando(false) }
      cambiarUsuario(s?.user.id)
      setSesion(s ? 'dentro' : 'fuera')
      // Al salir no queda nada de la sesión anterior en pantalla.
      if (!s) { setTareas([]); setLugares([]); setEdiciones([]); setUsuarios([]); setCargando(true); setErrorCarga(undefined) }
    })
    return () => data.subscription.unsubscribe()
  }, [])

  // R17: marcas «En edición». RLS solo se las entrega al administrador (al staff le llega una lista vacía).
  // Si fallan, no se marca error de carga: el tablero sigue funcionando y la base de datos igual protege la tarea.
  const cargarEdiciones = useCallback(async () => {
    const gen = generacion.current
    const { data, error } = await supabase.from('ediciones').select('tarea_id, admin_id, hasta')
    if (gen !== generacion.current || error) return
    setEdiciones((data as FilaEdicion[]).map(aEdicion))
  }, [])

  // Lee todo lo que el usuario puede ver. RLS decide qué filas llegan (R14, R18, R27).
  const cargar = useCallback(async () => {
    const gen = generacion.current
    const [t, l, p] = await Promise.all([
      supabase.from('tareas').select('*, pasos(id, orden, texto, hecho), tarea_responsables(perfil_id)').eq('eliminada', false).order('vence'),
      supabase.from('lugares').select('id, nombre').order('creado_en'),
      supabase.from('perfiles').select('id, nombre, correo, telefono, perfil, disponible_desde, disponible_hasta, activo, debe_cambiar_clave').order('nombre'),
    ])
    if (gen !== generacion.current) return
    if (!t.error) setTareas((t.data as FilaTarea[]).map(aTarea))
    if (!l.error) setLugares(l.data as Lugar[])
    if (!p.error) setUsuarios((p.data as FilaPerfil[]).map(aUsuario))
    const error = t.error ?? l.error ?? p.error
    setErrorCarga(error ? 'No se pudieron cargar los datos. Revisa tu conexión.' : undefined)
    setCargando(false)
    void cargarEdiciones()
  }, [cargarEdiciones])

  // Carga al entrar y se mantiene al día en tiempo real (el tablero ve el avance del staff sin recargar).
  const espera = useRef<number | undefined>(undefined)
  useEffect(() => {
    if (!usuarioId) return
    const recargar = () => { window.clearTimeout(espera.current); espera.current = window.setTimeout(() => void cargar(), 250) }
    // tarea_responsables no se publica (sus delete no pasan por RLS): un cambio de responsables
    // siempre llega como cambio en tareas, y al volver a la pestaña se relee todo por si se perdió algo.
    const canal = supabase.channel(`cambios-${usuarioId}`)
    for (const tabla of ['tareas', 'pasos', 'lugares']) {
      canal.on('postgres_changes', { event: '*', schema: 'public', table: tabla }, recargar)
    }
    // R17: una marca que se toma, se renueva o se suelta solo vuelve a leer las marcas, no todo.
    canal.on('postgres_changes', { event: '*', schema: 'public', table: 'ediciones' }, () => void cargarEdiciones())
    // Primera carga cuando la suscripción ya escucha: así no se pierde ningún cambio entre medio.
    canal.subscribe((estado) => { if (estado === 'SUBSCRIBED' || estado === 'CHANNEL_ERROR' || estado === 'TIMED_OUT') void cargar() })
    const alVolver = () => { if (document.visibilityState === 'visible') recargar() }
    document.addEventListener('visibilitychange', alVolver)
    window.addEventListener('online', recargar)
    return () => {
      window.clearTimeout(espera.current)
      document.removeEventListener('visibilitychange', alVolver)
      window.removeEventListener('online', recargar)
      void supabase.removeChannel(canal)
    }
  }, [usuarioId, cargar, cargarEdiciones])

  const usuarioPorId = (id: string) => usuarios.find((u) => u.id === id)

  const valor: Contexto = {
    sesion,
    usuario: usuarioId ? usuarioPorId(usuarioId) : undefined,
    cargando,
    errorCarga,
    reintentar: async () => { await cargar() },
    tareas,
    lugares,
    ediciones,
    usuarios,
    ahora,
    usuarioPorId,

    iniciarSesion: async (correo, clave) => {
      const { error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave })
      if (!error) return undefined
      if (sinConexion(error)) return 'No tienes conexión. Intenta de nuevo.'
      if (error.status === 429) return 'Demasiados intentos. Espera un momento y vuelve a intentar.'
      if (error.code === 'email_not_confirmed') return 'Tu cuenta todavía no está confirmada. Habla con el organizador del evento.'
      if (error.status === 400) return 'Correo o contraseña incorrectos.'
      return 'No se pudo entrar. Intenta de nuevo en un momento.'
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

    // R17: la base de datos decide quién se queda con la marca (bloquea la fila antes de decidir).
    tomarEdicion: async (tareaId) => {
      const { data, error } = await supabase.rpc('tomar_edicion', { p_tarea: tareaId })
      if (error) return { error: mensajeDe(error) }
      void cargarEdiciones()
      return { ocupadaPor: (data as string | null) ?? undefined }
    },
    soltarEdicion: async (tareaId) => {
      await supabase.rpc('soltar_edicion', { p_tarea: tareaId })
      void cargarEdiciones()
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

    // HU-04, R1, R2: crear la cuenta de Auth exige la service_role, así que lo hace la función de servidor.
    crearUsuario: async (d) => {
      const r = await llamarUsuarios({
        accion: 'crear', nombre: d.nombre.trim(), correo: d.correo.trim(), telefono: d.telefono.trim(),
        perfil: d.perfil, disponible_desde: d.desde, disponible_hasta: d.hasta, clave: d.clave,
      })
      await cargar()
      return { errores: r.errores, error: r.error }
    },

    // HU-05, R15: RLS deja al administrador cambiar estos datos; el correo y `activo` no (S-04-3, R23).
    editarUsuario: async (id, d) => {
      const { data, error } = await supabase.from('perfiles')
        .update({ nombre: d.nombre.trim(), telefono: d.telefono.trim(), perfil: d.perfil, disponible_desde: d.desde, disponible_hasta: d.hasta })
        .eq('id', id).select('id')
      await cargar()
      if (!error && (!data || data.length === 0)) return 'No tienes permiso para hacer esto.'
      return mensajeDe(error)
    },

    // HU-06, R23, A3-06, S-04-5: la función de servidor desactiva, ordena las tareas y bloquea la cuenta.
    eliminarUsuario: async (id) => {
      const r = await llamarUsuarios({ accion: 'eliminar', id })
      await cargar()
      return { error: r.error }
    },

    // ─── Spec 06 · Contraseñas
    recuperando,

    // HU-02, S-06-2: el mismo resultado exista o no la cuenta; solo se avisa si no hay conexión.
    // Un límite de envíos (429) solo pasa con cuentas que existen: se responde igual que un envío normal
    // para no revelar que la cuenta existe (revisión de la spec 06, hallazgo 5).
    pedirRecuperacion: async (correo) => {
      const { error } = await supabase.auth.resetPasswordForEmail(correo.trim().toLowerCase(), { redirectTo: `${window.location.origin}/` })
      if (error && sinConexion(error)) return 'No tienes conexión. Intenta de nuevo.'
      return undefined
    },

    // Por el enlace del correo o en el primer ingreso (S-06-4): la sesión ya está abierta.
    // Si la contraseña ya cambió pero falló quitar la marca, el reintento solo hace ese paso (revisión, hallazgo 3).
    guardarClaveNueva: async (nueva, yaCambiada = false) => {
      if (!yaCambiada) {
        const { error } = await supabase.auth.updateUser({ password: nueva })
        if (error) return errorDeClave(error)
      }
      // S-06-4: la base de datos solo quita la marca si la contraseña de verdad cambió.
      const { data: sinMarca, error: errMarca } = await supabase.rpc('clave_cambiada')
      if (errMarca || sinMarca !== true) {
        return { claveCambiada: true, error: 'Tu contraseña cambió, pero no se pudo terminar. Pulsa «Guardar contraseña» otra vez.' }
      }
      setRecuperando(false)
      recordarRecuperando(false)
      await cargar()
      return {}
    },

    // HU-03, S-06-3: la actual se comprueba en la app (volviendo a entrar con ella) y además se envía a Supabase,
    // que también la exige si está activo «Require current password when changing password» (revisión, hallazgo 1).
    cambiarClave: async (actual, nueva) => {
      const correo = usuarioId ? usuarioPorId(usuarioId)?.correo : undefined
      if (!correo) return { error: 'Tu sesión venció. Vuelve a entrar.' }
      const { error: errActual } = await supabase.auth.signInWithPassword({ email: correo, password: actual })
      if (errActual) {
        if (sinConexion(errActual)) return { error: 'No tienes conexión. Tu contraseña no cambió.' }
        if (errActual.status === 429) return { error: 'Demasiados intentos. Espera un momento y vuelve a intentar.' }
        if (errActual.code === 'invalid_credentials' || errActual.status === 400) return { campo: 'actual', error: 'La contraseña actual no es correcta.' }
        return { error: 'No se pudo cambiar la contraseña. Intenta de nuevo en un momento.' }
      }
      const { error } = await supabase.auth.updateUser({ password: nueva, current_password: actual })
      if (error) return errorDeClave(error)
      await supabase.rpc('clave_cambiada')
      return {}
    },
  }

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}
