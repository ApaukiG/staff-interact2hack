/** Observaciones del organizador (R30, C-02; DESIGN.md §7.2). Sin texto, no se muestra nada. */
export function NotaOrganizador({ texto }: { texto?: string }) {
  if (!texto) return null
  return (
    <section className="nota-organizador" aria-labelledby="titulo-nota-organizador">
      <h2 id="titulo-nota-organizador" className="kicker suave">Observaciones del organizador</h2>
      <p>{texto}</p>
    </section>
  )
}
