// Iconos del sistema (los mismos del brand board). Siempre decorativos: aria-hidden.
const TRAZOS: Record<string, string> = {
  reloj: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3 2',
  play: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M10 8.5l5 3.5-5 3.5z',
  arena: 'M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9',
  alerta: 'M12 3l10 18H2zM12 10v5M12 18h.01',
  check: 'M5 12l5 5 9-10',
  lugar: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 7a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5',
  tel: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  rayo: 'M13 2L4 14h7l-1 8 9-12h-7z',
  candado: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  chevron: 'M9 6l6 6-6 6',
  atras: 'M15 6l-6 6 6 6',
  lista: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  historial: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2',
  persona: 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 21a8 8 0 0 1 16 0',
  info: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 11v6M12 7.5h.01',
  vacio: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18',
  mas: 'M12 5v14M5 12h14',
  externo: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
}

export type NombreIcono = keyof typeof TRAZOS

export function Icono({ nombre, clase = 'ic' }: { nombre: NombreIcono; clase?: string }) {
  return (
    <svg className={clase} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
      strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray={nombre === 'vacio' ? '3 3' : undefined}>
      <path d={TRAZOS[nombre]} />
    </svg>
  )
}
