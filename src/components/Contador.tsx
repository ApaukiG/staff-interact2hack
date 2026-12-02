import type { Tarea } from '../data/tipos'

/** 7.8 Contador: hh:mm; segundos solo en los últimos 5 minutos (C-18). */
export function Contador({ tarea, ahora }: { tarea: Tarea; ahora: number }) {
  const ms = new Date(tarea.vence).getTime() - ahora
  const vencida = ms <= 0
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const dos = (n: number) => String(n).padStart(2, '0')
  const texto = vencida ? '00:00' : total < 300 ? `${dos(m)}:${dos(s)}` : `${dos(h)}:${dos(m)}`
  const clase = vencida ? 'cuenta c-vencida' : ms < 3_600_000 ? 'cuenta c-por-vencer' : 'cuenta'
  const frase = vencida ? 'La tarea ya venció' : `Faltan ${h > 0 ? `${h} horas y ` : ''}${m} minutos`
  return (
    <div>
      <p className="kicker suave">{vencida ? 'Venció' : 'Tiempo restante'}</p>
      <p className={clase} aria-label={frase}>{texto}</p>
    </div>
  )
}
