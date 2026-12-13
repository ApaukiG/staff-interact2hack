# 05 · Mensaje con las credenciales para WhatsApp

**Estado:** En revisión
**Rama:** `spec/05-mensaje-credenciales` · **PR:** pendiente
**Historias:** HU-04, criterio «recibe sus credenciales» (`docs/backlog/E2-usuarios.md`)

## 1. Historia

**Como** administrador, **quiero** que al crear un usuario la app me prepare un mensaje con su correo, su contraseña temporal y la dirección de la app, **para** enviárselo por WhatsApp sin escribirlo a mano ni equivocarme.

## 2. Reglas que cubre

| Regla | Qué dice | Cómo se cumple |
| --- | --- | --- |
| P-18 | «Las enviamos en correo con sus credenciales. También se podría enviar por WhatsApp.» | Al crear el usuario, la app muestra el mensaje listo con dos acciones: «Copiar mensaje» y «Abrir en WhatsApp». El envío por correo queda para cuando exista un servicio de correo propio (spec 06). |
| P-07 | El administrador pone la contraseña inicial. | Se usa la contraseña temporal que escribió en el formulario (spec 04). |
| R1 | Solo el administrador crea usuarios. | La pantalla solo aparece después de crear un usuario desde «Nuevo usuario». |

### Decisión de Pedro (13 de diciembre)

Entre enviar las credenciales por correo ahora (configurar un servicio de correo propio en Supabase) y preparar el mensaje para WhatsApp, se elige **WhatsApp**: es la alternativa que el mismo cliente dio en P-18 y no necesita configurar nada. El correo se hará junto con la recuperación de contraseña (spec 06), que también lo necesita.

### Supuestos de esta spec

- **S-05-1.** El mensaje se muestra una sola vez, justo después de crear el usuario. La contraseña no se guarda en ningún lado de la app: si el administrador sale de la pantalla, ya no puede volver a verla.
- **S-05-2.** «Abrir en WhatsApp» abre el chat con el número del usuario (`https://wa.me/<número>?text=<mensaje>`). Un celular de Ecuador (09…) se convierte a formato internacional (593 9…); un número con «+» se usa tal cual, sin el «+».
- **S-05-3.** La dirección del mensaje es la de la app que está usando el administrador (en producción, `https://staff-interact2hack.vercel.app`).
- **S-05-4.** La contraseña temporal no puede empezar ni terminar con `*`, `_`, `~` o `` ` ``: WhatsApp los toma como formato (negrita, cursiva…), los borra y el usuario no podría entrar. Error: «La contraseña no puede empezar ni terminar con *, _, ~ o `, porque WhatsApp le cambia el formato.». Solo lo valida el formulario: es un problema de cómo se ve el mensaje, no de seguridad.
- **S-05-5.** Un número «+593 0…» se envía a WhatsApp sin el 0 de marcación nacional.
- **S-05-6. Riesgo aceptado (decisión de Pedro, 13 de diciembre).** El enlace «Abrir en WhatsApp» lleva el mensaje completo, con la contraseña, en la dirección; por eso queda en el historial del navegador. Mientras no exista el cambio de contraseña (spec 06) es un riesgo en computadoras compartidas. Anotado como DT-18.

Lo que **no** cubre esta spec: envío por correo y recuperación o cambio de contraseña (spec 06, DT-11), volver a enviar las credenciales de un usuario ya creado.

## 3. Criterios de aceptación

- [ ] **DADO** el formulario de nuevo usuario lleno, **CUANDO** el administrador pulsa «Crear usuario» y se crea bien, **ENTONCES** ve la pantalla «Envía sus datos» con el mensaje listo, en lugar de volver directo a la lista.
- [ ] **DADO** esa pantalla, **CUANDO** pulsa «Copiar mensaje», **ENTONCES** el mensaje queda en el portapapeles y ve «Mensaje copiado.».
- [ ] **DADO** que el navegador no deja copiar, **CUANDO** pulsa «Copiar mensaje», **ENTONCES** ve «No se pudo copiar. Selecciona el mensaje y cópialo a mano.» y el mensaje sigue a la vista.
- [ ] **DADO** esa pantalla, **CUANDO** pulsa «Abrir en WhatsApp», **ENTONCES** se abre en otra pestaña el chat de WhatsApp con el número del usuario y el mensaje ya escrito.
- [ ] **DADO** esa pantalla, **CUANDO** pulsa «Ir a usuarios», **ENTONCES** vuelve a la lista con el aviso «Se creó a …».
- [ ] **DADO** que el administrador sale de la pantalla, **CUANDO** vuelve a la lista o al formulario, **ENTONCES** la contraseña ya no aparece en ningún lado (S-05-1).

## 4. Pantallas

| Pantalla | Ruta | Wireframe |
| --- | --- | --- |
| Envía sus datos (después de crear) | `#/admin/usuarios/nuevo` (mismo formulario, otro estado) | [mensaje-credenciales.png](05-mensaje-credenciales/wireframes/mensaje-credenciales.png) |

- **Encabezado:** kicker «Usuario creado», título «Envía sus datos».
- **Aviso de éxito:** «Se creó a Nombre. Envíale sus datos por WhatsApp o en persona.».
- **Mensaje:** bloque de solo lectura con el texto, respetando saltos de línea:

  > Hola, Camila. Ya tienes tu cuenta del staff del Interact2Hack.
  > Ingresa a: https://staff-interact2hack.vercel.app
  > Correo: candrade@estud.usfq.edu.ec
  > Contraseña temporal: Sol-Cotacachi-24
  > No compartas tu contraseña con nadie.

  El saludo usa el primer nombre. La contraseña se ve completa en pantalla (el administrador acaba de escribirla).
- **Formulario de nuevo usuario:** la nota bajo «Contraseña temporal» dice «Después de crearlo podrás enviársela por WhatsApp o entregársela en persona. Podrá entrar con ella desde el primer momento.».
- **Acciones:** «Copiar mensaje» (primario), «Abrir en WhatsApp» (secundario, enlace que abre otra pestaña, con el texto «se abre en otra pestaña» para lectores de pantalla) e «Ir a usuarios» (secundario).
- **Nota:** «La contraseña no se guarda en la app: cuando salgas de esta pantalla ya no podrás verla.» Si el navegador va a recargar o cerrar la pestaña, pregunta antes.
- **Sin WhatsApp:** si el teléfono no tiene un formato que WhatsApp reconozca, en lugar del botón sale «El teléfono no tiene un formato que WhatsApp reconozca: copia el mensaje y envíalo tú.».

Componentes del DESIGN.md §7: Botón (§7.1), Aviso (§7.10) y el bloque de solo lectura de «Observaciones del organizador» (§7.16) como base del mensaje. Tokens nuevos: ninguno.

## 5. Archivos

| Archivo | Cambio | Para qué |
| --- | --- | --- |
| `src/data/reglas.ts` | Modificado | `mensajeCredenciales()` y `enlaceWhatsApp()` (S-05-2, S-05-3), funciones puras. |
| `src/pantallas/FormUsuario.tsx` | Modificado | Después de crear, muestra el estado «Envía sus datos» en lugar de volver a la lista. |
| `src/pantallas/MensajeCredenciales.tsx` | Nuevo | La pantalla «Envía sus datos». |
| `src/styles/componentes.css` | Modificado | Estilo del bloque del mensaje, con tokens. |
| `docs/specs/05-mensaje-credenciales/` | Nuevo | Wireframe y capturas. |
| `docs/prd/PRD.md`, `docs/backlog/`, specs 03 y 04, `src/pantallas/Cuenta.tsx` | Modificado | La recuperación de contraseña pasa a ser la spec 06; E2, §8 del PRD y HU-04 dicen cómo se entregan las credenciales. |
| `docs/deuda-tecnica.md` | Modificado | DT-18: la contraseña en el enlace de WhatsApp (S-05-6). |

## 6. Verificación

| # | Cómo se verifica | Resultado esperado |
| --- | --- | --- |
| V-1 | `npm run build` | Sin errores |
| V-2 | `npm run lint` | Sin errores |
| V-3 | Crear un usuario de prueba en la vista previa | Aparece «Envía sus datos» con el mensaje correcto |
| V-4 | «Copiar mensaje» y pegarlo | El texto pegado es el mensaje completo |
| V-5 | «Abrir en WhatsApp» con un celular 09… y con un número con «+» | Abre `wa.me` con el número en formato internacional y el texto |
| V-6 | «Ir a usuarios» y volver atrás | La contraseña ya no aparece |
| V-7 | Captura comparada con el wireframe | Coinciden en estructura y textos |

No toca la base de datos ni la función `usuarios`: no hace falta el asesor de seguridad ni `pruebas-rls.sql`.

## 7. Resultados

Verificado el 13 de diciembre en la vista previa de Vercel (`spec/05-mensaje-credenciales`) contra Supabase real. Usuario de prueba: «Sofía Herrera (prueba)», eliminado al terminar (desactivado y bloqueado, R23).

| # | Resultado | Evidencia |
| --- | --- | --- |
| V-1 | ✅ | `npm run build` sin errores |
| V-2 | ✅ | `npm run lint` sin errores ni avisos |
| V-3 | ✅ | Al crear a Sofía apareció «Envía sus datos» con el mensaje correcto: [envia-sus-datos.png](05-mensaje-credenciales/capturas/envia-sus-datos.png) |
| V-4 | ✅ | Pedro pulsó «Copiar mensaje» y pegó el texto: llegó completo y con sus saltos de línea |
| V-5 | ⚠️ Parcial | No se abrió el enlace para no escribir a un número de prueba. `enlaceWhatsApp()` se probó con `0991234567` → `593991234567`, `099 123 4567` → `593991234567` y `+1 (305) 555-0123` → `13055550123`; con un número inválido no aparece el botón. |
| V-6 | ⚠️ Parcial | No se probó en el navegador. Por diseño, la contraseña solo vive en el estado de la pantalla (no en la URL, ni en el almacenamiento del navegador, ni en la base de datos), así que al salir se pierde. |
| V-7 | ✅ | La captura coincide con el wireframe en estructura y textos. Diferencia: no tiene el enlace «‹ Usuarios» de arriba; para salir está «Ir a usuarios», que además deja el aviso en la lista. |

En la vista previa, la dirección del mensaje es la de la rama; en producción será `https://staff-interact2hack.vercel.app` (S-05-3).

Revisión adversarial (otro agente, sin ver la construcción): build y lint limpios; la contraseña no queda en la URL de la app ni en el almacenamiento del navegador; el enlace va con `encodeURIComponent` y `rel="noopener noreferrer"`; foco y región viva correctos. Hallazgos y qué se hizo:

| # | Gravedad | Hallazgo | Qué se hizo |
| --- | --- | --- | --- |
| 1 | Media | El PRD y el backlog seguían con «credenciales por correo». | Actualizados E2 y §8 del PRD (con los supuestos de la spec 04) y el criterio de HU-04. |
| 2 | Media | La nota del formulario decía «Entrégasela en persona». | Nuevo texto que menciona WhatsApp, también en la spec (§4). |
| 3 | Media | La contraseña queda en el historial del navegador por el enlace de WhatsApp. | Pedro decide dejarlo así: riesgo aceptado S-05-6 y DT-18, hasta la spec 06. |
| 4 | Baja | La spec citaba §7.11 en lugar de §7.16. | Corregido. |
| 5 | Baja | Una contraseña como `*Sol2024*` se vería en negrita en WhatsApp. | S-05-4: el formulario no acepta contraseñas que empiecen o terminen con `* _ ~ ``. |
| 6 | Baja | El bloque juntaba espacios seguidos de la contraseña. | `white-space: pre-wrap` en el mensaje. |
| 7 | Baja | Regla CSS que no cambiaba nada. | Reemplazada por la del punto 6. |
| 8 | Baja | `enlaceWhatsApp` copiaba el patrón del teléfono. | Reutiliza `limpiarTelefono()` y `PATRON_TELEFONO`. |
| 9 | Baja | «+593 0991234567» daba un enlace inválido. | S-05-5: se quita el 0. |
| 10 | Baja | Si faltaba el botón de WhatsApp no se decía por qué. | Nota en su lugar. |
| 11 | Baja | Copiar dos veces no se volvía a anunciar. | Se reinicia el estado antes de copiar. |
| 12 | Baja | Al recargar se perdía la contraseña sin aviso. | El navegador pregunta antes de recargar o cerrar. |
| 13 | Baja | La spec 04 se marcó «Hecha» en esta rama. | Se menciona en el PR. |
| 14 | Sugerencia | «Entra en:» suena peninsular. | Ahora «Ingresa a:» (decisión de Pedro). |

## 8. Pendientes

- Envío de credenciales por correo: spec 06, junto con la recuperación de contraseña (necesita un servicio de correo propio en Supabase Auth).
- **Pregunta al cliente:** ¿le sirve recibir las credenciales por WhatsApp mientras tanto?
