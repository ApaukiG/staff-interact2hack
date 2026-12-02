import { useEffect, useState } from 'react'

/** Enrutador mínimo con el hash de la URL (#/tareas, #/tarea/t-1, #/admin…). */
export function useRuta() {
  const leer = () => window.location.hash.replace(/^#/, '') || '/'
  const [ruta, setRuta] = useState(leer)
  useEffect(() => {
    const cambio = () => { setRuta(leer()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', cambio)
    return () => window.removeEventListener('hashchange', cambio)
  }, [])
  return ruta
}

export const ir = (ruta: string) => { window.location.hash = ruta }
