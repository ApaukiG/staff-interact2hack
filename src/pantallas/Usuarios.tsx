import { useEffect, useRef, useState } from 'react'
import { Aviso } from '../components/Aviso'
import { EstadoCargando } from '../components/EstadoCargando'
import { Icono } from '../components/Icono'
import { franja, motivoParaNoEliminar } from '../data/reglas'
import type { Usuario } from '../data/tipos'
import { tomarAviso } from '../state/avisos'
import { useTareas } from '../state/contexto'
import { AdminMarco } from './AdminMarco'

const PERFIL: Record<Usuario['perfil'], string> = { admin: 'Administrador', staff: 'Staff' }

/** Spec 04 · HU-04 y HU-06: usuarios activos del evento (R23: los eliminados no aparecen). */
export function Usuarios() {
  const { usuarios, usuario, tareas, cargando, errorCarga, reintentar, eliminarUsuario } = useTareas()
  const [exito, setExito] = useState(tomarAviso)
  const [confirmando, setConfirmando] = useState<string>()
  const [eliminando, setEliminando] = useState(false)
  const [errorFila, setErrorFila] = useState<string>()
  // El foco va al aviso de éxito: al eliminar, la fila con el foco desaparece y no debe caer al inicio de la página.
  const zonaExito = useRef<HTMLDivElement>(null)
  useEffect(() => { if (exito) zonaExito.current?.focus() }, [exito])

  const activos = usuarios.filter((u) => u.activo)

  const pedirConfirmacion = (u: Usuario) => { setConfirmando(u.id); setErrorFila(undefined); setExito(undefined) }
  const cancelar = (id: string) => {
    setConfirmando(undefined)
    setErrorFila(undefined)
    // El foco vuelve al botón que abrió la confirmación.
    requestAnimationFrame(() => document.getElementById(`eliminar-${id}`)?.focus())
  }
  const eliminar = async (u: Usuario) => {
    if (eliminando) return
    setEliminando(true)
    const { error: fallo } = await eliminarUsuario(u.id)
    setEliminando(false)
    if (fallo) return setErrorFila(fallo)
    setConfirmando(undefined)
    setExito(`Se eliminó a ${u.nombre}. Ya no puede entrar ni recibir tareas.`)
  }

  if (cargando) return <AdminMarco><EstadoCargando bloques={5} /></AdminMarco>
  return (
    <AdminMarco>
      <div className="encabezado">
        <div>
          <p className="kicker">Administración</p>
          <h1 className="titulo-pantalla">Usuarios</h1>
        </div>
        <a className="boton primario" href="#/admin/usuarios/nuevo"><Icono nombre="mas" />Nuevo usuario</a>
      </div>

      {/* El Aviso ya tiene role="status"; este contenedor solo recibe el foco. */}
      <div ref={zonaExito} tabIndex={-1}>{exito && <Aviso tipo="exito">{exito}</Aviso>}</div>
      {errorCarga && (
        <div className="fila-flex">
          <Aviso tipo="error">{errorCarga}</Aviso>
          <button type="button" className="boton secundario chico" onClick={() => void reintentar()}>Reintentar</button>
        </div>
      )}

      {activos.length === 0 && !errorCarga ? (
        <p className="vacio">Todavía no hay usuarios. Crea el primero con «Nuevo usuario».</p>
      ) : activos.length > 0 && (
        <div className="tabla-scroll">
          <table>
            <caption>Usuarios del evento</caption>
            <thead>
              <tr><th>Nombre</th><th>Correo</th><th>Teléfono</th><th>Perfil</th><th>Disponibilidad</th><th><span className="oculto">Acción</span></th></tr>
            </thead>
            <tbody>
              {activos.map((u) => {
                if (confirmando === u.id) {
                  const motivo = motivoParaNoEliminar(u, usuario?.id, tareas) ?? errorFila
                  return (
                    <tr key={u.id} className="confirmar">
                      <td colSpan={6}>
                        {motivo ? (
                          <div className="fila-flex">
                            <Aviso tipo="error">{motivo}</Aviso>
                            <button type="button" className="boton secundario chico" autoFocus onClick={() => cancelar(u.id)}>Entendido</button>
                          </div>
                        ) : (
                          <div className="fila-flex" role="group" aria-label={`Confirmar eliminación de ${u.nombre}`}>
                            <span className="destacado">¿Eliminar a {u.nombre}? Ya no podrá entrar ni recibir tareas.</span>
                            <span className="fila-flex">
                              <button type="button" className="boton peligro chico" aria-disabled={eliminando} onClick={() => void eliminar(u)}>
                                {eliminando ? 'Eliminando…' : 'Sí, eliminar'}
                              </button>
                              <button type="button" className="boton secundario chico" autoFocus onClick={() => cancelar(u.id)}>Cancelar</button>
                            </span>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                }
                const soyYo = u.id === usuario?.id
                return (
                  <tr key={u.id}>
                    <td className="destacado-celda">{u.nombre}</td>
                    <td>{u.correo}</td>
                    <td>{u.telefono || <span className="suave">Sin teléfono</span>}</td>
                    <td>{PERFIL[u.perfil]}</td>
                    <td>{franja(u.disponibilidad)}</td>
                    <td>
                      <div className="fila-flex acciones-fila">
                        <a className="boton secundario chico" href={`#/admin/usuario/${u.id}`} aria-label={`Editar a ${u.nombre}`}>Editar</a>
                        {/* A3-06: la fila propia no tiene «Eliminar». */}
                        {soyYo ? (
                          <span className="pequeno suave">Tu cuenta</span>
                        ) : (
                          <button id={`eliminar-${u.id}`} type="button" className="boton peligro chico" aria-label={`Eliminar a ${u.nombre}`}
                            onClick={() => pedirConfirmacion(u)}>Eliminar</button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </AdminMarco>
  )
}
