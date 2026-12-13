import { createClient } from '@supabase/supabase-js'

// Solo la URL y la clave pública (publishable). Nunca la service_role (AGENTS.md §5.6).
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const clave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

if (!url || !clave) {
  throw new Error('Faltan VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY. Copia .env.example como .env.local.')
}

// Spec 06: el enlace del correo vuelve con datos en el hash de la URL. Se leen antes de que Supabase los procese
// y los borre: «type=recovery» si es para crear una contraseña nueva; «error_code=» si el enlace venció o ya se usó.
const hashInicial = window.location.hash
export const llegoPorRecuperacion = hashInicial.includes('type=recovery')
export const enlaceVencido = hashInicial.includes('error_code=')

export const supabase = createClient(url, clave)
