import { createClient } from '@supabase/supabase-js'

// Solo la URL y la clave pública (publishable). Nunca la service_role (AGENTS.md §5.6).
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const clave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

if (!url || !clave) {
  throw new Error('Faltan VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY. Copia .env.example como .env.local.')
}

// Spec 06: el enlace del correo vuelve con la sesión en el hash de la URL. Se lee antes de que Supabase lo procese
// y lo borre, y se recuerda en la pestaña (sessionStorage) por si la persona recarga antes de crear su contraseña.
// Un enlace vencido vuelve con «error_code=…»: eso lo resuelve el enrutador (App.tsx).
const CLAVE_RECUPERANDO = 'staff-i2h:recuperando'
const hashInicial = window.location.hash
if (hashInicial.includes('access_token=') && hashInicial.includes('type=recovery')) {
  try { sessionStorage.setItem(CLAVE_RECUPERANDO, '1') } catch { /* sin almacenamiento: vale solo para esta carga */ }
}
const leerRecuperando = () => { try { return sessionStorage.getItem(CLAVE_RECUPERANDO) === '1' } catch { return false } }
export const llegoPorRecuperacion = leerRecuperando() || (hashInicial.includes('access_token=') && hashInicial.includes('type=recovery'))
export const recordarRecuperando = (si: boolean) => {
  try { if (si) sessionStorage.setItem(CLAVE_RECUPERANDO, '1'); else sessionStorage.removeItem(CLAVE_RECUPERANDO) } catch { /* nada que hacer */ }
}

export const supabase = createClient(url, clave)
