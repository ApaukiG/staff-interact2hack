// Spec 04 · Función de servidor para crear y eliminar usuarios (C-01, HU-04, HU-06).
// Corre en Supabase (Deno). La service_role la pone Supabase como variable de entorno: nunca está en el repo
// ni en el navegador (AGENTS.md §5.6). Editar usuarios no pasa por aquí: lo cubre RLS (perfiles).
// Se publica con `supabase functions deploy usuarios` (README, «Cómo correrlo»).
import { createClient } from 'npm:@supabase/supabase-js@2'

const URL = Deno.env.get('SUPABASE_URL')!
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

// Mismos valores que src/data/reglas.ts (S-04-2, S-04-7, S-04-8). Si cambias uno, cambia el otro.
const LARGO_MINIMO_CLAVE = 8
const LARGO_MAXIMO_NOMBRE = 80
const LARGO_MAXIMO_TELEFONO = 20
const PATRON_CORREO = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/
const PATRON_TELEFONO = /^(09\d{8}|\+\d{8,15})$/

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const responder = (estado: number, cuerpo: Record<string, unknown>) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...cors, 'Content-Type': 'application/json' } })

// Mismo criterio que validarUsuario() en src/data/reglas.ts (S-04-1, S-04-2, S-04-7, S-04-8): la interfaz no es la única defensa.
type Errores = Partial<Record<'nombre' | 'correo' | 'telefono' | 'perfil' | 'disponibilidad' | 'clave', string>>
function validar(d: Record<string, unknown>): Errores {
  const e: Errores = {}
  const texto = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
  const nombre = texto(d.nombre), telefono = texto(d.telefono)
  if (!nombre) e.nombre = 'Escribe el nombre.'
  else if (nombre.length > LARGO_MAXIMO_NOMBRE) e.nombre = `El nombre puede tener hasta ${LARGO_MAXIMO_NOMBRE} caracteres.`
  if (!PATRON_CORREO.test(texto(d.correo))) e.correo = 'Escribe un correo válido.'
  if (!telefono) e.telefono = 'Escribe el teléfono.'
  else if (telefono.length > LARGO_MAXIMO_TELEFONO) e.telefono = `El teléfono puede tener hasta ${LARGO_MAXIMO_TELEFONO} caracteres.`
  else if (!PATRON_TELEFONO.test(telefono.replace(/[\s\-()]/g, ''))) {
    e.telefono = 'Escribe un celular que empiece con 09 (10 dígitos) o un número con + y el código de país.'
  }
  if (d.perfil !== 'admin' && d.perfil !== 'staff') e.perfil = 'Elige un perfil.'
  const desde = Number(d.disponible_desde), hasta = Number(d.disponible_hasta)
  if (!Number.isInteger(desde) || !Number.isInteger(hasta) || desde < 0 || hasta > 24 || hasta <= desde) {
    e.disponibilidad = 'La hora final tiene que ser después de la inicial.'
  }
  if (typeof d.clave !== 'string' || d.clave.length < LARGO_MINIMO_CLAVE) {
    e.clave = `La contraseña temporal necesita al menos ${LARGO_MINIMO_CLAVE} caracteres.`
  }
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
  const { data: quien } = await servidor.from('perfiles').select('perfil, activo, debe_cambiar_clave').eq('id', sesion.user.id).maybeSingle()
  if (!quien || quien.perfil !== 'admin' || !quien.activo) {
    return responder(403, { error: 'Solo un administrador puede gestionar usuarios.' })
  }
  // S-06-4: un administrador con la contraseña temporal no gestiona usuarios hasta cambiarla.
  if (quien.debe_cambiar_clave) return responder(403, { error: 'Primero cambia tu contraseña temporal.' })

  let d: Record<string, unknown>
  try { d = await req.json() } catch { return responder(400, { error: 'Solicitud inválida.' }) }

  if (d.accion === 'crear') {
    const errores = validar(d)
    if (Object.keys(errores).length) return responder(400, { errores })

    // R2: el perfil va en app_metadata, que solo escribe el servidor. Ojo: Supabase crea la cuenta sin
    // app_metadata y la agrega después, así que el trigger crear_perfil crea el perfil como staff, todo el día.
    const { data: creado, error } = await servidor.auth.admin.createUser({
      email: String(d.correo).trim().toLowerCase(),
      password: String(d.clave),
      email_confirm: true, // Decisión del 13 de diciembre: contraseña temporal entregada en persona, sin correo.
      user_metadata: { nombre: String(d.nombre).trim(), telefono: String(d.telefono).trim() },
      app_metadata: { perfil: d.perfil, disponible_desde: Number(d.disponible_desde), disponible_hasta: Number(d.disponible_hasta) },
    })
    if (error || !creado.user) {
      if (error?.code === 'email_exists' || /already been registered/i.test(error?.message ?? '')) {
        return responder(409, { errores: { correo: 'Ya existe un usuario con ese correo' } })
      }
      // Supabase rechaza correos que el patrón deja pasar: se muestra en el campo, no como error general.
      if (error?.code === 'email_address_invalid' || (error?.code === 'validation_failed' && /email/i.test(error.message))) {
        return responder(400, { errores: { correo: 'Escribe un correo válido.' } })
      }
      if (error?.code === 'weak_password') {
        return responder(400, { errores: { clave: 'Esa contraseña es muy débil. Usa otra más larga.' } })
      }
      return responder(500, { error: 'No se pudo crear el usuario. Inténtalo de nuevo.' })
    }

    // Por eso el perfil y la disponibilidad se guardan aquí (R2, R15). Si falla, se borra la cuenta recién
    // creada para no dejar a nadie como staff disponible todo el día (hallazgo 3 de la revisión).
    const { data: guardado, error: errPerfil } = await servidor.from('perfiles')
      // S-06-4 (spec 06): quien entra con la contraseña temporal tiene que cambiarla antes de seguir.
      .update({ perfil: d.perfil, disponible_desde: Number(d.disponible_desde), disponible_hasta: Number(d.disponible_hasta), debe_cambiar_clave: true })
      .eq('id', creado.user.id).select('id')
    if (errPerfil || !guardado?.length) {
      await servidor.auth.admin.deleteUser(creado.user.id)
      return responder(500, { error: 'No se pudo crear el usuario. Inténtalo de nuevo.' })
    }
    return responder(201, { id: creado.user.id })
  }

  if (d.accion === 'eliminar') {
    if (typeof d.id !== 'string') return responder(400, { error: 'Falta el usuario.' })
    if (d.id === sesion.user.id) return responder(409, { error: 'No puedes eliminarte a ti mismo.' }) // A3-06

    // Un usuario ya eliminado no se toca: así un reintento nunca lo desbloquea.
    const { data: objetivo } = await servidor.from('perfiles').select('activo').eq('id', d.id).maybeSingle()
    if (!objetivo?.activo) return responder(409, { error: 'Ese usuario no existe o ya fue eliminado.' })

    // Hallazgo 2: primero se bloquea la cuenta (R23: no puede iniciar sesión) y después se desactiva.
    // Si el bloqueo falla no se cambia nada y se puede reintentar; si la desactivación se rechaza, se desbloquea.
    const { error: errBloqueo } = await servidor.auth.admin.updateUserById(d.id, { ban_duration: '876000h' })
    if (errBloqueo) return responder(500, { error: 'No se pudo eliminar el usuario. Inténtalo de nuevo.' })

    // R23, A3-06, S-04-5: la base de datos valida, ordena las tareas y desactiva el perfil.
    const { error } = await servidor.rpc('desactivar_usuario', { p_usuario: d.id, p_admin: sesion.user.id })
    if (error) {
      // Solo se desbloquea si sigue activo (otro administrador pudo eliminarlo en ese mismo instante).
      const { data: sigue } = await servidor.from('perfiles').select('activo').eq('id', d.id).maybeSingle()
      const { error: errDesbloqueo } = sigue?.activo
        ? await servidor.auth.admin.updateUserById(d.id, { ban_duration: 'none' })
        : { error: null }
      if (errDesbloqueo) {
        return responder(500, { error: 'No se pudo eliminar el usuario y su cuenta quedó bloqueada. Inténtalo de nuevo para completar la eliminación.' })
      }
      return error.code === 'P0001'
        ? responder(409, { error: error.message })
        : responder(500, { error: 'No se pudo eliminar el usuario. Inténtalo de nuevo.' })
    }
    return responder(200, { ok: true })
  }

  return responder(400, { error: 'Acción desconocida.' })
})
