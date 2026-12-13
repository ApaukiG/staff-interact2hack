# 06 · Recuperar y cambiar la contraseña

**Estado:** En revisión
**Rama:** `spec/06-contrasenas` · **PR:** pendiente
**Historias:** HU-02 y HU-03 (`docs/backlog/E1-acceso.md`)

## 1. Historia

**Como** miembro del staff o administrador, **quiero** recuperar mi contraseña por correo si la olvido y cambiarla desde la app, **para** entrar sin pedirle ayuda al organizador y dejar de usar la contraseña temporal que me entregaron.

## 2. Reglas que cubre

| Regla | Qué dice | Cómo se cumple |
| --- | --- | --- |
| PRD §4 (Must), E1 | Recuperación de contraseña por correo. | «¿Olvidaste tu contraseña?» en la pantalla de inicio envía un enlace por correo (Supabase Auth con el Gmail de Pedro como servicio de correo). |
| P-16 | «Pones tu correo y te llega…» para staff y administradores, «sin que intervenga la administración». | Funciona igual para los dos perfiles y no pasa por el administrador. Ver S-06-1: llega un enlace, no una contraseña temporal. |
| P-37 | El staff cambia su contraseña por su cuenta. | «Cambiar contraseña» en «Tu perfil» del staff y en la barra del administrador. |
| P-07 | El administrador pone la contraseña inicial y el usuario la cambia después. | Quien entra por primera vez con la contraseña temporal tiene que cambiarla antes de seguir (S-06-4). |
| DT-11, DT-18 | Sin recuperación ni cambio de contraseña; la temporal queda en el historial por el enlace de WhatsApp. | Se saldan: hay recuperación y cambio, y la temporal deja de servir apenas el usuario entra. |

### Decisiones de Pedro (13 de diciembre)

- **Servicio de correo:** Gmail de Pedro con una «contraseña de aplicación», configurado como SMTP propio en Supabase Auth. Gratis, unos 500 correos al día y sin dominio propio. La configuración la hace Pedro en Google y en Supabase (§8, «Configuración»).
- **Cambio obligatorio al primer ingreso:** sí.
- **Credenciales por correo al crear un usuario:** no entran en esta spec. Siguen por WhatsApp (spec 05).

### Supuestos de esta spec

- **S-06-1.** Para recuperar, llega un **enlace** para crear una contraseña nueva, no una contraseña temporal (P-16 dice «contraseña temporal»). HU-02 ya lo pide así y es lo que hace Supabase Auth; es más seguro porque el enlace caduca.
- **S-06-2.** Al pedir la recuperación, el mensaje es el mismo exista o no la cuenta: «Si ese correo está registrado, te llegará un enlace para crear una contraseña nueva. Revisa también la carpeta de spam.» (HU-02).
- **S-06-3.** Para cambiar la contraseña con la sesión iniciada se pide la **contraseña actual**, para que nadie la cambie desde un celular prestado o una computadora que quedó abierta. La app la comprueba (vuelve a entrar con ella) y además la envía a Supabase. El ajuste de Supabase que la exigiría también en el servidor («Require current password when updating») queda **apagado**: con él encendido, el primer ingreso falla, porque «Crea tu contraseña» no envía la temporal (§7, segunda verificación). Ese límite queda en DT-19.
- **S-06-4.** Al crear un usuario desde la app, queda marcado para cambiar su contraseña. Al entrar, antes de ver cualquier otra pantalla, ve «Crea tu contraseña»; cuando la cambia, la marca se quita. Mientras tenga la marca, la base de datos no le deja leer ni modificar datos (solo su propio perfil), y la marca solo se quita si la contraseña de verdad cambió. El primer administrador, creado en el panel de Supabase, no queda marcado; tampoco los usuarios creados antes de esta spec, que eran todos de prueba.
- **S-06-5.** La contraseña nueva sigue las mismas reglas que la temporal: al menos 8 caracteres (S-04-2) y distinta de la actual.
- **S-06-6.** Un usuario desactivado (R23) no puede recuperar su contraseña: su cuenta está bloqueada en Supabase Auth, así que el enlace no le abre sesión, y si llegara a entrar ve «Tu cuenta no está activa» (la app revisa R23 antes que la recuperación). La pantalla de «Recupera tu contraseña» muestra el mismo mensaje de S-06-2. No se probó.

Lo que **no** cubre esta spec: credenciales por correo al crear un usuario (sigue la spec 05), que el administrador restablezca la contraseña de otro (P-16 lo menciona; queda en Pendientes), protección contra contraseñas filtradas (DT-16).

## 3. Criterios de aceptación

- [ ] **DADO** la pantalla «Entrar», **CUANDO** el usuario pulsa «¿Olvidaste tu contraseña?», escribe su correo y pulsa «Enviar enlace», **ENTONCES** ve el mensaje de S-06-2 y le llega un correo en español con el enlace.
- [ ] **DADO** un correo que no está registrado, **CUANDO** pide el enlace, **ENTONCES** ve el mismo mensaje y no llega nada.
- [ ] **DADO** el enlace del correo, **CUANDO** lo abre, **ENTONCES** llega a «Crea tu contraseña», escribe la nueva dos veces, guarda y entra a su pantalla de inicio (tablero o «Mis tareas»).
- [ ] **DADO** un enlace vencido o ya usado, **CUANDO** lo abre, **ENTONCES** ve «El enlace ya no sirve. Pide uno nuevo.» en la pantalla «Recupera tu contraseña», lista para pedir otro, tenga o no la sesión abierta.
- [ ] **DADO** un usuario con sesión, **CUANDO** abre «Cambiar contraseña», escribe la actual y la nueva dos veces y guarda, **ENTONCES** ve «Tu contraseña cambió.» y la siguiente vez entra con la nueva.
- [ ] **DADO** una contraseña actual incorrecta, dos contraseñas que no coinciden, una de menos de 8 caracteres o una igual a la actual, **CUANDO** guarda, **ENTONCES** ve el error debajo del campo y no cambia nada.
- [ ] **DADO** un usuario recién creado desde la app, **CUANDO** entra con la contraseña temporal, **ENTONCES** ve «Crea tu contraseña» y no puede ir a otra pantalla hasta cambiarla (S-06-4).
- [ ] **DADO** que ya la cambió, **CUANDO** vuelve a entrar, **ENTONCES** va directo a su pantalla de inicio.
- [ ] **DADO** un miembro del staff, **CUANDO** intenta quitarse la marca de cambio obligatorio de otra persona por la API, **ENTONCES** se le rechaza.

## 4. Pantallas

| Pantalla | Ruta | Wireframe |
| --- | --- | --- |
| Entrar (con el enlace nuevo) | `#/` | [contrasenas.png](06-contrasenas/wireframes/contrasenas.png) |
| ¿Olvidaste tu contraseña? | `#/recuperar` | El mismo wireframe |
| Crea tu contraseña (por el enlace del correo o en el primer ingreso) | Sin ruta propia: aparece en lugar de cualquier pantalla mientras haga falta | El mismo wireframe |
| Cambiar contraseña (con sesión) | `#/cuenta/clave` | El mismo wireframe |

- **Entrar:** debajo del botón «Entrar», el enlace «¿Olvidaste tu contraseña?».
- **¿Olvidaste tu contraseña?:** kicker «Staff · Interact2Hack», título «Recupera tu contraseña», campo «Correo de la universidad», botón primario «Enviar enlace» y enlace «Volver a entrar». Al enviar, el mensaje de S-06-2 en un Aviso de información, más «Si no te llega en unos minutos, vuelve a pedirlo.».
- **Crea tu contraseña:** título «Crea tu contraseña», campos «Contraseña nueva» y «Repite la contraseña nueva», nota «Al menos 8 caracteres.» botón primario «Guardar contraseña» y «Cerrar sesión» como única salida. En el primer ingreso, además: «Por seguridad, cambia la contraseña temporal que te entregaron.».
- **Cambiar contraseña:** título «Cambiar contraseña», campos «Contraseña actual», «Contraseña nueva» y «Repite la contraseña nueva», botón primario «Guardar contraseña» y «Cancelar». Para el staff va dentro del marco del celular; para el administrador, dentro del marco de escritorio.
- **Formulario de nuevo usuario (spec 04 y 05):** la nota bajo «Contraseña temporal» pasa a decir «Después de crearlo podrás enviársela por WhatsApp o entregársela en persona. La primera vez que entre tendrá que cambiarla.».
- **Accesos:** en «Tu perfil» del staff, el botón «Cambiar contraseña» deja de estar deshabilitado. En la barra del administrador, junto a su nombre, el enlace «Cambiar contraseña».
- Todos los campos de contraseña con `type="password"`, `autocomplete` correcto (`current-password` / `new-password`) y errores debajo del campo con `role="alert"`.

Componentes del DESIGN.md §7: Botón (§7.1), Campo de formulario (§7.2), Aviso (§7.10). Tokens nuevos: ninguno.

## 5. Archivos

| Archivo | Cambio | Para qué |
| --- | --- | --- |
| `supabase/migrations/20261213000006_clave_temporal.sql` | Nuevo | Columna `perfiles.debe_cambiar_clave` y función `clave_cambiada()`, que solo quita la marca del propio usuario (S-06-4). |
| `supabase/migrations/20261213000007_clave_temporal_servidor.sql` | Nuevo | Revisión: con la marca no se ven datos (`es_admin()` y `es_staff()` la exigen en falso); huella de la contraseña temporal en `privado.claves_temporales`; `clave_cambiada()` devuelve si quitó la marca y solo lo hace si la contraseña cambió. |
| `supabase/functions/usuarios/index.ts` | Modificado | Al crear, marca `debe_cambiar_clave = true`; un administrador con la marca no gestiona usuarios. |
| `supabase/pruebas-rls.sql` | Modificado | Nadie quita la marca escribiendo directo en la tabla, ni la de otro; con la marca no se ven tareas pero sí el propio perfil; `clave_cambiada()` no quita la marca si la contraseña sigue igual y sí cuando cambió. |
| `src/data/reglas.ts` | Modificado | `validarClaveNueva()` (S-06-5). |
| `src/state/Tareas.tsx`, `src/state/contexto.ts` | Modificado | `pedirRecuperacion()`, `cambiarClave()`; el evento de recuperación de Supabase lleva a «Crea tu contraseña». |
| `src/pantallas/Recuperar.tsx`, `NuevaClave.tsx`, `CambiarClave.tsx` | Nuevo | Las tres pantallas. |
| `src/pantallas/Inicio.tsx`, `Cuenta.tsx`, `AdminMarco.tsx`, `src/App.tsx` | Modificado | Enlaces, rutas y el paso obligatorio del primer ingreso. |
| `docs/specs/06-contrasenas/` | Nuevo | Wireframe y capturas. |
| `README.md`, `docs/deuda-tecnica.md`, `docs/backlog/` | Modificado | Configuración del correo, DT-11 y DT-18 saldadas, HU-02 y HU-03. |

## 6. Verificación

| # | Cómo se verifica | Resultado esperado |
| --- | --- | --- |
| V-1 | `npm run build` | Sin errores |
| V-2 | `npm run lint` | Sin errores |
| V-3 | Asesor de seguridad de Supabase | Sin alertas nuevas |
| V-4 | ✅ | Después de la revisión (migración 7 aplicada): **66 de 66 «ok»**, contadas todas. Las de la spec 06: nadie quita la marca escribiendo directo ni la de otro; con la marca no se ven tareas pero sí el propio perfil; `clave_cambiada()` no quita la marca si la contraseña sigue igual y sí cuando cambió; sin sesión no se llama. |
| V-5 | Pedir el enlace con el correo de un usuario de prueba, abrirlo y crear la contraseña | Llega el correo en español; entra con la nueva |
| V-6 | Pedir el enlace con un correo que no existe | Mismo mensaje; no llega nada |
| V-7 | Abrir un enlace ya usado | «El enlace ya no sirve. Pide uno nuevo.» |
| V-8 | Cambiar la contraseña con sesión: bien, con la actual incorrecta, sin coincidir y corta | Cambia solo en el primer caso; errores debajo de cada campo |
| V-9 | Crear un usuario desde la app y entrar con la temporal | Pide «Crea tu contraseña» antes de cualquier otra pantalla; después ya no |
| V-10 | Captura de cada pantalla junto al wireframe | Coinciden en estructura y textos |

## 7. Resultados

Verificado el 13 de diciembre en la vista previa de Vercel (`spec/06-contrasenas`) contra Supabase real, con el correo configurado (Gmail de Pedro como SMTP). Usuario de prueba: «Lucía Mora (prueba)», creado desde la app y eliminado al terminar (desactivado y bloqueado, R23). Las migraciones `20261213000006_clave_temporal.sql` y `20261213000007_clave_temporal_servidor.sql` y la función `usuarios` (versión 6) ya están aplicadas; el asesor de seguridad no muestra alertas nuevas después de la migración 7.

| # | Resultado | Evidencia |
| --- | --- | --- |
| V-1 | ✅ | `npm run build` sin errores |
| V-2 | ✅ | `npm run lint` sin errores ni avisos |
| V-3 | ✅ con nota | Una alerta nueva del mismo tipo que las de la spec 03: `clave_cambiada()` la puede llamar cualquier usuario con sesión. Es a propósito: cada usuario quita **su propia** marca y la función no recibe parámetros. |
| V-4 | ✅ | 63 pruebas: las 5 nuevas de la spec 06 dan «ok» (nadie quita la marca escribiendo directo, `clave_cambiada()` solo quita la propia, sin sesión no se llama). En esa corrida solo se mostraron las filas 50 a 63; las 1 a 49 son las mismas que pasaron en la spec 04 y no cambiaron. |
| V-5 | ✅ | Lucía pidió el enlace, le llegó el correo en español a la bandeja de entrada en menos de un minuto ([correo-recuperacion.png](06-contrasenas/capturas/correo-recuperacion.png)), lo abrió, creó la contraseña y llegó a «Mis tareas». Los registros de Supabase muestran el enlace usado (12:28:15) y la contraseña cambiada (12:28:51). |
| V-6 | ✅ | Con `+noexiste` la pantalla mostró el mismo mensaje que con un correo real ([recuperar-enviado.png](06-contrasenas/capturas/recuperar-enviado.png)) y Pedro confirmó que no le llegó nada a su Gmail. |
| V-7 | ✅ | El enlace ya usado lleva a «El enlace ya no sirve. Pide uno nuevo.»: [enlace-vencido.png](06-contrasenas/capturas/enlace-vencido.png) |
| V-8 | ✅ | Actual incorrecta ([cambiar-actual-incorrecta.png](06-contrasenas/capturas/cambiar-actual-incorrecta.png)), igual a la actual ([cambiar-igual-a-la-actual.png](06-contrasenas/capturas/cambiar-igual-a-la-actual.png)) y cambio correcto ([cambiar-listo.png](06-contrasenas/capturas/cambiar-listo.png)). «No coinciden» se probó en el primer ingreso ([no-coinciden.png](06-contrasenas/capturas/no-coinciden.png)). La contraseña corta no se probó en el navegador (la valida `validarClaveNueva()`). |
| V-9 | ✅ | Lucía entró con la temporal y vio «Crea tu contraseña» antes que nada ([primer-ingreso.png](06-contrasenas/capturas/primer-ingreso.png)); después llegó a «Mis tareas» ([primer-ingreso-listo.png](06-contrasenas/capturas/primer-ingreso-listo.png)) y no se la volvió a pedir. |
| V-10 | ✅ | Las capturas coinciden con el wireframe. |

No se probó: que el primer ingreso rechace la **misma** contraseña temporal (depende de Supabase, que devuelve `same_password`; la app lo muestra en el campo).

### Segunda verificación (13 de diciembre, tarde)

Después de cambiar dos ajustes en Supabase (Authentication → Sign In / Providers → Email): «Minimum password length» de 6 a **8** (igual que `LARGO_MINIMO_CLAVE` en la app) y «Require current password when updating» encendido. Misma vista previa, con `+staff` y un usuario nuevo, «Prueba Spec 06» (`+prueba10`), creado desde la app y eliminado desde la app al terminar (desactivado y bloqueado, R23). Evidencia: capturas de Pedro y registros de Supabase Auth.

| Prueba | Con el ajuste encendido | Con el ajuste apagado |
| --- | --- | --- |
| Recuperar por correo (V-5), con `+staff` | ✅ Enlace pedido (16:25), abierto (16:25) y contraseña guardada (16:27, 200). La sesión de recuperación no pide la actual. | No se repitió (no depende del ajuste). |
| Primer ingreso (V-9), con `+prueba10` | ❌ «Crea tu contraseña» falló tres veces con «No se pudo cambiar la contraseña. Intenta de nuevo en un momento.»: Supabase respondió `current_password_required` (400). Una contraseña de menos de 8 caracteres sí se rechazó en el campo. | ✅ Contraseña guardada (16:48) y llegó a «Mis tareas». |
| Cambiar con sesión (V-8), con `+prueba10` | — | ✅ Actual incorrecta: «La contraseña actual no es correcta.» (`invalid_credentials`, 16:51). Igual a la actual: «…tiene que ser distinta de la actual.» (la app lo detecta sin llamar a Supabase). Bien hecho: «Tu contraseña cambió.» (16:52, 200). |

**Decisión de Pedro:** el ajuste queda **apagado**. La contraseña actual se sigue exigiendo en la app al cambiarla con sesión; lo que se pierde es la comprobación en el servidor (DT-19). Que «Crea tu contraseña» muestre un mensaje genérico ante `current_password_required` solo importa si el ajuste se vuelve a encender, y queda en la misma deuda.

Revisión adversarial (otro agente, sin ver la construcción): build y lint limpios; las protecciones de la marca en la base de datos son correctas; leer el hash antes de crear el cliente de Supabase evita la carrera con el evento de recuperación; áreas táctiles y tokens correctos. Hallazgos y qué se hizo:

| # | Gravedad | Hallazgo | Qué se hizo |
| --- | --- | --- | --- |
| 1 | Media | La contraseña actual solo se comprobaba en la app: desde la consola se podía cambiar sin ella. | La app la envía también a Supabase (`current_password`). Pedro activó «Require current password when updating», pero rompía el primer ingreso y se volvió a apagar (§7, segunda verificación): la comprobación en el servidor queda como DT-19. |
| 2 | Media | El cambio obligatorio era solo de pantalla: con la marca se leían datos por la API y `clave_cambiada()` se podía llamar sin cambiar nada. | Migración 7: con la marca no se ven datos, y la marca solo se quita si la contraseña cambió (huella de la temporal). Los usuarios anteriores a la spec eran de prueba: no hace falta marcarlos (S-06-4). |
| 3 | Media | Si fallaba quitar la marca, el usuario quedaba atascado sin mensaje. | Se revisa el resultado; si falla, avisa y el reintento solo hace ese paso. |
| 4 | Media | «Sin conexión» se detectaba buscando «fetch»: en iPhone daba «La contraseña actual no es correcta» o decía que el enlace se envió. | `sinConexion()` reconoce los errores de red de Chrome, Safari y Firefox y los 5xx de Supabase; «actual incorrecta» solo con `invalid_credentials`. También en el inicio de sesión. |
| 5 | Media | El 429 de «Recuperar» revelaba que la cuenta existe. | Con 429 se muestra el mismo mensaje, que ahora suma «Si no te llega en unos minutos, vuelve a pedirlo.». |
| 6 | Baja | El enlace vencido no avisaba si había sesión. | Se revisa `error_code=` antes que la sesión. |
| 7 | Baja | `recuperando` podía quedar pegado, sin salida, o perderse al recargar. | Se olvida al cerrar sesión, exige `access_token` en el hash, se recuerda en la pestaña (sessionStorage) y «Cerrar sesión» está en los dos modos. |
| 8 | Baja | La recuperación se revisaba antes que R23 y S-06-6 no estaba probado. | Ahora va después de R23; S-06-6 reformulado y marcado como no probado. |
| 9 | Baja | Doble «página actual» en la barra del administrador. | «Tablero» no se marca en «Cambiar contraseña». |
| 10 | Baja | Foco y textos: errores del servidor sin foco, «Escribe tu correo» sin foco, «Tu perfil» para el admin, ocho espacios como contraseña. | Corregidos; el admin ve «Tu cuenta». |
| 11 | Baja | `enlaceVencido` exportado sin uso. | Eliminado. |
| 12 | Baja | La spec no coincidía con el código (ruta, criterio, pruebas, plantilla) y la captura del correo mostraba datos del buzón. | Spec corregida; plantilla en `06-contrasenas/correo-recuperacion.html`; captura recortada. La spec 05 pasó a «Hecha» en esta rama: se menciona en el PR. |

## 8. Pendientes

### Configuración que hace Pedro (antes de probar)

1. **Google:** con la verificación en dos pasos activa, crear una «contraseña de aplicación» para Supabase.
2. **Supabase → Authentication → Emails → SMTP Settings:** activar el SMTP propio con `smtp.gmail.com`, puerto 465, su Gmail como usuario y remitente, la contraseña de aplicación y el nombre «Staff Interact2Hack».
3. **Supabase → Authentication → Emails → Templates → Reset password:** asunto «Crea tu nueva contraseña · Staff Interact2Hack» y el texto de `docs/specs/06-contrasenas/correo-recuperacion.html`.
4. **Supabase → Authentication → URL Configuration:** Site URL `https://staff-interact2hack.vercel.app` y, en Redirect URLs, la de producción, la de las vistas previas de Vercel y `http://localhost:5173`.
5. **Supabase → Authentication → Sign In / Providers → Email:** «Minimum password length» en **8**, igual que la app. «Require current password when updating» **apagado**: encendido, rompe el primer ingreso (S-06-3, DT-19).

La contraseña de aplicación solo se escribe en Supabase: nunca en el repositorio, en Vercel ni en el chat.

### Otros

- **Pregunta al cliente:** P-16 dice que el administrador «también puede cambiarla desde el panel». ¿Hace falta, ahora que cada usuario puede recuperarla solo?
- **Pregunta al cliente:** confirmar S-06-1 (enlace en vez de contraseña temporal).
