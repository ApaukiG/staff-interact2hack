import { useEffect, useId, useRef, useState } from 'react'
import { Aviso } from '../components/Aviso'
import { Icono } from '../components/Icono'
import { enlaceWhatsApp, mensajeCredenciales } from '../data/reglas'
import { dejarAviso } from '../state/avisos'
import { ir } from '../state/ruta'
import { AdminMarco } from './AdminMarco'

export interface UsuarioCreado { nombre: string; correo: string; telefono: string; clave: string }

/**
 * Spec 05 · «Envía sus datos»: después de crear un usuario, el mensaje con sus credenciales para WhatsApp (P-18).
 * S-05-1: la contraseña solo vive en esta pantalla; al salir, se pierde.
 */
export function MensajeCredenciales({ usuario }: { usuario: UsuarioCreado }) {
  const idMensaje = useId()
  const titulo = useRef<HTMLHeadingElement>(null)
  const [copia, setCopia] = useState<'ok' | 'error'>()
  const texto = mensajeCredenciales({ ...usuario, url: window.location.origin }) // S-05-3
  const whatsapp = enlaceWhatsApp(usuario.telefono, texto)

  // La pantalla cambia sin cambiar de ruta: el foco va al título para que se anuncie.
  useEffect(() => { titulo.current?.focus() }, [])

  // S-05-1: si el administrador recarga o cierra la pestaña, el navegador le pregunta antes de perder la contraseña.
  useEffect(() => {
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', avisar)
    return () => window.removeEventListener('beforeunload', avisar)
  }, [])

  const copiar = async () => {
    setCopia(undefined) // Para que un segundo «Copiar» se vuelva a anunciar.
    try {
      await navigator.clipboard.writeText(texto)
      setCopia('ok')
    } catch {
      setCopia('error')
    }
  }

  const irAUsuarios = () => {
    dejarAviso(`Se creó a ${usuario.nombre.trim()}.`)
    ir('/admin/usuarios')
  }

  return (
    <AdminMarco>
      <p className="kicker">Usuario creado</p>
      <h1 className="titulo-pantalla" ref={titulo} tabIndex={-1}>Envía sus datos</h1>
      <Aviso tipo="exito">Se creó a {usuario.nombre.trim()}. Envíale sus datos por WhatsApp o en persona.</Aviso>

      <section className="nota-organizador mensaje-credenciales" aria-labelledby={idMensaje}>
        <h2 id={idMensaje} className="kicker suave">Mensaje</h2>
        <p className="texto-libre">{texto}</p>
      </section>

      <div className="acciones">
        <button type="button" className="boton primario" onClick={() => void copiar()}>Copiar mensaje</button>
        {whatsapp && (
          <a className="boton secundario" href={whatsapp} target="_blank" rel="noopener noreferrer">
            Abrir en WhatsApp<Icono nombre="externo" /><span className="oculto"> (se abre en otra pestaña)</span>
          </a>
        )}
        <button type="button" className="boton secundario" onClick={irAUsuarios}>Ir a usuarios</button>
      </div>
      {!whatsapp && <p className="pequeno suave">El teléfono no tiene un formato que WhatsApp reconozca: copia el mensaje y envíalo tú.</p>}
      <div aria-live="polite">
        {copia === 'ok' && <p className="pequeno">Mensaje copiado.</p>}
        {copia === 'error' && <p className="pequeno">No se pudo copiar. Selecciona el mensaje y cópialo a mano.</p>}
      </div>
      <p className="pequeno suave">La contraseña no se guarda en la app: cuando salgas de esta pantalla ya no podrás verla.</p>
    </AdminMarco>
  )
}
