import type { ReactNode } from 'react'
import { Icono, type NombreIcono } from './Icono'

type Tipo = 'por-vencer' | 'error' | 'exito' | 'info'
const ICONO: Record<Tipo, NombreIcono> = { 'por-vencer': 'arena', error: 'alerta', exito: 'check', info: 'info' }

/** 7.10 Avisos. */
export function Aviso({ tipo, children }: { tipo: Tipo; children: ReactNode }) {
  return (
    <div className={`aviso a-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      <Icono nombre={ICONO[tipo]} />
      <div>{children}</div>
    </div>
  )
}
