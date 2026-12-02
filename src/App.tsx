import { Cuenta } from './pantallas/Cuenta'
import { DetalleTarea } from './pantallas/DetalleTarea'
import { Historial } from './pantallas/Historial'
import { MisTareas } from './pantallas/MisTareas'
import { useRuta } from './state/ruta'
import { ProveedorTareas } from './state/Tareas'
import './styles/componentes.css'

function Pantalla() {
  const ruta = useRuta()
  const tarea = ruta.match(/^\/tarea\/(.+)$/)
  if (tarea) return <DetalleTarea id={tarea[1]} />
  if (ruta === '/historial') return <Historial />
  if (ruta === '/cuenta') return <Cuenta />
  return <MisTareas />
}

export default function App() {
  return (
    <ProveedorTareas>
      <Pantalla />
    </ProveedorTareas>
  )
}
