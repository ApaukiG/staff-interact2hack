import { createClient } from '@supabase/supabase-js'

// Solo la URL y la clave pública (publishable). Nunca la service_role (AGENTS.md §5.6).
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const clave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

if (!url || !clave) {
  throw new Error('Faltan VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY. Copia .env.example como .env.local.')
}

export const supabase = createClient(url, clave)
