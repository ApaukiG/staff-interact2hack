// Spec 04 · Función de servidor para crear y eliminar usuarios (C-01, HU-04, HU-06).
// Corre en Supabase (Deno). La service_role la pone Supabase como variable de entorno: nunca está en el repo
// ni en el navegador (AGENTS.md §5.6). Editar usuarios no pasa por aquí: lo cubre RLS (perfiles).
import { createClient } from 'npm:@supabase/supabase-js@2'

const URL = Deno.env.get('SUPABASE_URL')!
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const responder = (estado: number, cuerpo: Record<string, unknown>) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...cors, 'Content-Type': 'application/json' } })

// Mismo criterio que validarUsuario() en src/data/reglas.ts (S-04-1, S-04-2): la interfaz no es la única defensa.
type Errores = Partial<Record<'nombre' | 'correo' | 'telefono' | 'perfil' | 'disponibilidad' | 'clave', string>>
function validar(d: Record<string, unknown>): Errores {
  const e: Errores = {}
  const texto = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
  if (!texto(d.nombre)) e.nombre = 'Escribe el nombre.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto(d.correo))) e.correo = 'Escribe un correo válido.'
  if (!texto(d.telefono)) e.telefono = 'Escribe el teléfono.'
  if (d.perfil !== 'admin' && d.perfil !== 'staff') e.perfil = 'Elige un perfil.'
  const desde = Number(d.disponible_desde), hasta = Number(d.disponible_hasta)
  if (!Number.isInteger(desde) || !Number.isInteger(hasta) || desde < 0 || hasta > 24 || hasta <= desde) {
    e.disponibilidad = 'La hora final tiene que ser después de la inicial.'
  }
  if (typeof d.clave !== 'string' || d.clave.length < 8) e.clave = 'La contraseña temporal necesita al menos 8 caracteres.'
  return e
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return responder(405, { error: 'Método no permitido.' })

  const servidor = createClient(URL, SERVICE, { auth: { persistSession: false } })

  // R1: solo un administrador activo crea o elimina usuarios.
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  const { data: sesion } = await servidor.auth.getUser(token)
  if (!sesion?.user) return responder(401, { error: 'Inicia sesión de nuevo.' })
  const { data: quien } = await servidor.from('perfiles').select('perfil, activo').eq('id', sesion.user.id).maybeSingle()
  if (!quien || quien.perfil !== 'admin' || !quien.activo) {
    return responder(403, { error: 'Solo un administrador puede gestionar usuarios.' })
  }

  let d: Record<string, unknown>
  try { d = await req.json() } catch { return responder(400, { error: 'Solicitud inválida.' }) }

  if (d.accion === 'crear') {
    const errores = validar(d)
    if (Object.keys(errores).length) return responder(400, { errores })
    const correo = String(d.correo).trim().toLowerCase()

    // R2: el perfil va en app_metadata, que solo escribe el servidor; el trigger crear_perfil lo lee (spec 03).
    const { data: creado, error } = await servidor.auth.admin.createUser({
      email: correo,
      password: String(d.clave),
      email_confirm: true, // Decisión del 13 de diciembre: contraseña temporal entregada en persona, sin correo.
      user_metadata: { nombre: String(d.nombre).trim(), telefono: String(d.telefono).trim() },
      app_metadata: { perfil: d.perfil },
    })
    if (error || !creado.user) {
      if (error?.code === 'email_exists' || /already been registered/i.test(error?.message ?? '')) {
        return responder(409, { errores: { correo: 'Ya existe un usuario con ese correo' } })
      }
      if (error?.code === 'weak_password') {
        return responder(400, { errores: { clave: 'Esa contraseña es muy débil. Usa otra más larga.' } })
      }
      return responder(500, { error: 'No se pudo crear el usuario. Inténtalo de nuevo.' })
    }

    const { error: errDisp } = await servidor.from('perfiles')
      .update({ disponible_desde: Number(d.disponible_desde), disponible_hasta: Number(d.disponible_hasta) })
      .eq('id', creado.user.id)
    if (errDisp) return responder(500, { error: 'El usuario se creó, pero no se guardó su disponibilidad. Edítalo para corregirla.' })
    return responder(201, { id: creado.user.id })
  }

  if (d.accion === 'eliminar') {
    if (typeof d.id !== 'string') return responder(400, { error: 'Falta el usuario.' })
    // R23, A3-06, S-04-5: la base de datos valida, ordena las tareas y desactiva el perfil.
    const { error } = await servidor.rpc('desactivar_usuario', { p_usuario: d.id, p_admin: sesion.user.id })
    if (error) {
      return error.code === 'P0001'
        ? responder(409, { error: error.message })
        : responder(500, { error: 'No se pudo eliminar el usuario. Inténtalo de nuevo.' })
    }
    // R23: además no puede iniciar sesión. Si esto falla, igual queda inactivo y la app no le muestra nada.
    const { error: errBloqueo } = await servidor.auth.admin.updateUserById(d.id, { ban_duration: '876000h' })
    if (errBloqueo) return responder(200, { aviso: 'Se eliminó, pero su sesión puede seguir abierta un rato.' })
    return responder(200, { ok: true })
  }

  return responder(400, { error: 'Acción desconocida.' })
})
