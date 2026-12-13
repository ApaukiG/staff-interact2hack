// Mensaje de éxito que una pantalla deja para la siguiente (p. ej., el formulario de usuario a la lista).
let pendiente: string | undefined

export const dejarAviso = (texto: string) => { pendiente = texto }

/** Devuelve el aviso pendiente y lo borra, para que se muestre una sola vez. */
export const tomarAviso = () => { const t = pendiente; pendiente = undefined; return t }
