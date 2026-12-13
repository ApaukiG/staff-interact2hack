/** Campo de contraseña (DESIGN.md §7.2) con su error y su nota enlazados por aria-describedby. Spec 06. */
export function CampoClave({ id, etiqueta, valor, cambiar, error, nota, autocompletar }: {
  id: string
  etiqueta: string
  valor: string
  cambiar: (v: string) => void
  error?: string
  nota?: string
  autocompletar: 'current-password' | 'new-password'
}) {
  const describe = [nota ? `nota-${id}` : '', error ? `error-${id}` : ''].filter(Boolean).join(' ') || undefined
  return (
    <div className={error ? 'campo error' : 'campo'}>
      <label htmlFor={id}>{etiqueta}</label>
      <input id={id} type="password" autoComplete={autocompletar} value={valor} onChange={(e) => cambiar(e.target.value)}
        aria-invalid={!!error} aria-describedby={describe} />
      {nota && <span id={`nota-${id}`} className="pequeno suave">{nota}</span>}
      {error && <span id={`error-${id}`} className="mensaje" role="alert">{error}</span>}
    </div>
  )
}
