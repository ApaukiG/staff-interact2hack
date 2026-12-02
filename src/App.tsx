import { Cuenta } from './pantallas/Cuenta'
import { DetalleTarea } from './pantallas/DetalleTarea'
import { FormTarea } from './pantallas/FormTarea'
import { Historial } from './pantallas/Historial'
import { Inicio } from './pantallas/Inicio'
import { MisTareas } from './pantallas/MisTareas'
import { Tablero } from './pantallas/Tablero'
import { useRuta } from './state/ruta'
import { ProveedorTareas } from './state/Tareas'
import './styles/componentes.css'

function Pantalla() {
  const ruta = useRuta()
  let m: RegExpMatchArray | null
  if ((m = ruta.match(/^\/tarea\/(.+)$/))) return <DetalleTarea id={m[1]} />
  if ((m = ruta.match(/^\/admin\/tarea\/(.+)$/))) return <FormTarea key={m[1]} id={m[1]} />
  switch (ruta) {
    case '/tareas': return <MisTareas />
    case '/historial': return <Historial />
    case '/cuenta': return <Cuenta />
    case '/admin': return <Tablero />
    case '/admin/nueva': return <FormTarea key="nueva" />
    default: return <Inicio />
  }
}

export default function App() {
  return (
    <ProveedorTareas>
      <Pantalla />
    </ProveedorTareas>
  )
}
