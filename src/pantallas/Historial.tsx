import { TarjetaTarea } from '../components/Tarjetas'
import { useTareas } from '../state/contexto'
import { EstadoCargando } from '../components/EstadoCargando'
import { StaffMarco } from './StaffMarco'

/** Historial del staff (P-37): las tareas que completó. */
export function Historial() {
  const { tareas, ahora, usuario, cargando } = useTareas()
  const usuarioId = usuario?.id
  const hechas = tareas
    .filter((t) => t.completadaPor === usuarioId)
    .sort((a, b) => (b.completadaEn ?? '').localeCompare(a.completadaEn ?? ''))
  if (cargando) return <StaffMarco activa="historial"><EstadoCargando /></StaffMarco>
  return (
    <StaffMarco activa="historial">
      <p className="kicker">Lo que ya hiciste</p>
      <h1 className="titulo-pantalla">Historial</h1>
      {hechas.length === 0
        ? <p className="vacio">Todavía no has completado tareas. Cuando finalices una, aparecerá aquí.</p>
        : <div className="lista">{hechas.map((t) => <TarjetaTarea key={t.id} tarea={t} ahora={ahora} />)}</div>}
    </StaffMarco>
  )
}
