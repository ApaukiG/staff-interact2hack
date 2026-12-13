import { TarjetaSenal, TarjetaTarea } from '../components/Tarjetas'
import { tareaSenal, visibleParaStaff } from '../data/reglas'
import { useTareas } from '../state/contexto'
import { EstadoCargando } from '../components/EstadoCargando'
import { StaffMarco } from './StaffMarco'

export function MisTareas() {
  const { tareas, ahora, usuario, cargando } = useTareas()
  const usuarioId = usuario?.id ?? ''
  const mias = tareas.filter((t) => visibleParaStaff(t, usuarioId) && !t.completadaPor)
  const senal = tareaSenal(mias, ahora)
  const resto = mias.filter((t) => t !== senal).sort((a, b) => a.vence.localeCompare(b.vence))
  const nombre = usuario?.nombre.split(' ')[0]

  if (cargando) return <StaffMarco activa="tareas"><EstadoCargando /></StaffMarco>
  return (
    <StaffMarco activa="tareas">
      <p className="kicker">Hola, {nombre}</p>
      <h1 className="titulo-pantalla">Mis tareas</h1>
      {mias.length === 0 ? (
        <p className="vacio">No tienes tareas asignadas. Cuando un organizador te asigne una, aparecerá aquí.</p>
      ) : (
        <>
          {senal && <TarjetaSenal tarea={senal} ahora={ahora} />}
          {resto.length > 0 && <h2 className="kicker suave grupo">Después · {resto.length}</h2>}
          <div className="lista">
            {resto.map((t) => <TarjetaTarea key={t.id} tarea={t} ahora={ahora} />)}
          </div>
        </>
      )}
    </StaffMarco>
  )
}
