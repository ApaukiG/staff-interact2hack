// Paso 1: pantalla de comprobación de tokens y fuentes locales.
// Se reemplaza en el paso 2 por las pantallas del prototipo.
export default function App() {
  return (
    <main style={{ padding: 'var(--espacio-5) var(--espacio-4)', display: 'grid', gap: 'var(--espacio-3)' }}>
      <p className="kicker">Staff · Interact2Hack</p>
      <h1 className="titulo-pantalla">Mis tareas</h1>
      <p className="dato">Teatro Calderón de la Barca · vence 09:00</p>
      <p className="suave">Prototipo del Avance 3. Si ves esta página con letras altas y condensadas en el título, las fuentes locales funcionan.</p>
    </main>
  )
}
