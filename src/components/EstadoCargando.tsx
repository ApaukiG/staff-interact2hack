/** Estado «Cargando» del DESIGN.md §7.15: bloques del tamaño de las tarjetas, sin brillo animado. */
export function EstadoCargando({ bloques = 3 }: { bloques?: number }) {
  return (
    <div className="lista" role="status" aria-label="Cargando">
      {Array.from({ length: bloques }, (_, i) => <div key={i} className="esqueleto" />)}
    </div>
  )
}
