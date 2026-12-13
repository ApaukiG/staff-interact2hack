# 04 · Gestión de usuarios

**Estado:** En revisión
**Rama:** `spec/04-usuarios` · **PR:** pendiente
**Historias:** HU-04, HU-05 y HU-06 (`docs/backlog/E2-usuarios.md`)

## 1. Historia

**Como** administrador, **quiero** ver, crear, editar y eliminar usuarios desde la app, **para** armar el staff del evento y mantenerlo al día sin entrar al panel de Supabase.

El cliente lo pidió en la presentación del 2 de diciembre (C-01). Hoy los usuarios solo se crean en el panel de Supabase (spec 03, §8). Esta spec salda DT-05.

## 2. Reglas que cubre

| Regla | Qué dice | Cómo se cumple |
| --- | --- | --- |
| R1, P-13 | No hay registro público: solo el administrador crea usuarios. | El alta se hace con la función de servidor `usuarios` (Edge Function de Supabase), que comprueba que quien llama es un administrador activo. El registro público sigue desactivado en Supabase Auth. |
| R2, P-13, P-38 | Cada usuario tiene un único perfil: administrador o staff. | El formulario tiene un solo selector «Perfil» con dos opciones. Al crear, la función guarda el perfil en `app_metadata`, que solo escribe el servidor (spec 03). |
| R15 | Al asignar, solo aparece el staff disponible en ese horario. | La disponibilidad se edita aquí; el formulario de tarea ya la usa. Cambiarla no toca las tareas ya asignadas (HU-05). |
| R23, P-41 | Eliminar un usuario no lo borra: queda desactivado y su nombre se conserva en las tareas que ejecutó. | Eliminar pone `perfiles.activo = false` y bloquea su cuenta de Auth (no puede iniciar sesión). La fila no se borra, así que `tareas.completada_por` sigue mostrando su nombre. |
| A3-06 | Un administrador no puede eliminarse a sí mismo. `[SUPUESTO]` | La fila del usuario con la sesión abierta no tiene «Eliminar» y la función lo rechaza. El trigger `proteger_perfil` (spec 03) ya lo impide en la base de datos. |
| C-01 | El administrador puede agregar, editar y eliminar usuarios. | Esta spec completa. |
| AGENTS §5.6 | En el frontend solo la clave pública. | La `service_role` solo existe dentro de la función de servidor, como variable que Supabase le da; nunca en el repo ni en Vercel. |

### Decisión de Pedro (13 de diciembre)

HU-04 dice que el usuario nuevo «recibe sus credenciales por correo». El correo gratuito de Supabase solo envía a los miembros del equipo del proyecto y con un límite de unos pocos correos por hora, así que no llegaría a unos 30 estudiantes (A3-02). **Decisión:** el administrador escribe una **contraseña temporal** en el formulario y se la entrega al estudiante en persona. El envío por correo queda como pregunta al cliente (§8).

### Supuestos de esta spec

- **S-04-1.** Campos obligatorios: nombre, correo, teléfono, perfil y disponibilidad; al crear, también la contraseña temporal. El teléfono es obligatorio porque el staff se contacta entre compañeros (DESIGN.md §7.11).
- **S-04-2.** La contraseña temporal tiene al menos 8 caracteres.
- **S-04-3.** El correo no se edita después de crear al usuario: es su usuario para entrar. Si está mal, se elimina y se crea de nuevo.
- **S-04-4.** Un usuario eliminado no se puede reactivar desde la app (no está en HU-04 a HU-06).
- **S-04-5.** No se puede eliminar a un usuario que es responsable de una tarea **en ejecución** (R7: esa tarea no se puede modificar). Si solo tiene tareas pendientes o vencidas, se elimina y se le quita de esas tareas: las que se quedan sin responsables pasan a «No asignada» (R4) y aparecen en el tablero para reasignarlas.
- **S-04-6.** Un miembro del staff con tareas abiertas no puede pasar a administrador: primero se le quita de esas tareas (P-38: los perfiles no se combinan).
- **S-04-7.** El nombre tiene hasta 80 caracteres y el teléfono hasta 20 (revisión adversarial, hallazgo 7).
- **S-04-8.** El teléfono es un celular de Ecuador (09 y 8 dígitos más) o un número con «+» y el código de país (8 a 15 dígitos), por si llega staff de otro país. Se ignoran espacios, guiones y paréntesis. Lo propuso Pedro al probar (13 de diciembre); queda como pregunta al cliente.

Lo que **no** cubre esta spec: envío de credenciales por correo, recuperación y cambio de contraseña (DT-11, spec 05), disponibilidad por día (DT-06), reactivar usuarios y administradores con permisos distintos (A3-08).

## 3. Criterios de aceptación

- [ ] **DADO** un administrador, **CUANDO** abre «Usuarios», **ENTONCES** ve a todos los usuarios activos con nombre, correo, teléfono, perfil y disponibilidad, ordenados por nombre.
- [ ] **DADO** el formulario lleno con datos válidos, **CUANDO** pulsa «Crear usuario», **ENTONCES** el usuario aparece en la lista y puede entrar con su correo y la contraseña temporal.
- [ ] **DADO** un correo que ya existe, **CUANDO** intenta guardar, **ENTONCES** ve «Ya existe un usuario con ese correo» debajo del campo y no se crea otro.
- [ ] **DADO** un campo obligatorio vacío o una contraseña de menos de 8 caracteres, **CUANDO** intenta guardar, **ENTONCES** ve el error debajo de ese campo.
- [ ] **DADO** un usuario de la lista, **CUANDO** el administrador cambia su nombre, teléfono, perfil o disponibilidad y guarda, **ENTONCES** el cambio se ve en la lista y la nueva disponibilidad cuenta en las próximas asignaciones.
- [ ] **DADO** un usuario con tareas asignadas, **CUANDO** se edita su disponibilidad, **ENTONCES** sus tareas ya asignadas no cambian.
- [ ] **DADO** un usuario, **CUANDO** el administrador pulsa «Eliminar» y confirma, **ENTONCES** deja de aparecer en la lista y al asignar tareas, y si intenta entrar no puede.
- [ ] **DADO** un usuario eliminado que completó tareas, **CUANDO** se ve una de esas tareas en el historial o el tablero, **ENTONCES** sigue apareciendo su nombre.
- [ ] **DADO** un usuario responsable de una tarea en ejecución, **CUANDO** el administrador intenta eliminarlo, **ENTONCES** ve el motivo y no se elimina (S-04-5).
- [ ] **DADO** el administrador con la sesión abierta, **CUANDO** ve su propia fila, **ENTONCES** no tiene «Eliminar», y la función de servidor rechaza el intento si llega por la API.
- [ ] **DADO** un miembro del staff, **CUANDO** llama a la función `usuarios` o intenta cambiar perfiles por la API, **ENTONCES** se le rechaza.

## 4. Pantallas

| Pantalla | Ruta | Wireframe |
| --- | --- | --- |
| Lista de usuarios (escritorio) | `#/admin/usuarios` | [usuarios-lista.png](04-usuarios/wireframes/usuarios-lista.png) |
| Crear usuario | `#/admin/usuarios/nuevo` | [usuario-formulario.png](04-usuarios/wireframes/usuario-formulario.png) |
| Editar usuario | `#/admin/usuario/:id` | Mismo wireframe, sin contraseña y con el correo de solo lectura |

- **Barra del administrador:** se agregan los enlaces «Tablero» y «Usuarios», con el actual marcado con `aria-current="page"`.
- **Lista:** tabla con `caption` «Usuarios del evento», columnas Nombre, Correo, Teléfono, Perfil, Disponibilidad (por ejemplo «08:00 – 18:00») y Acción («Editar» y «Eliminar»). Arriba, un solo botón primario «Nuevo usuario». Estados de §7.15: cargando, vacío («Todavía no hay usuarios. Crea el primero con «Nuevo usuario».») y error con «Reintentar».
- **Eliminar:** confirmación en la misma fila, no con `window.confirm` (DT-08): «¿Eliminar a Nombre? Ya no podrá entrar ni recibir tareas.» con «Sí, eliminar» (botón de peligro) y «Cancelar». Si no se puede (S-04-5), el motivo en un Aviso de error.
- **Formulario:** campos Nombre, Correo de la universidad, Teléfono, Perfil (Staff / Administrador), Disponible desde y Disponible hasta (horas), y al crear, «Contraseña temporal» con la nota «Entrégasela en persona. Podrá entrar con ella desde el primer momento.». Botón primario «Crear usuario» o «Guardar cambios», y «Cancelar». Mientras guarda: «Guardando…» con `aria-disabled`.
- Datos de ejemplo realistas del staff del Interact2Hack (estudiantes de la USFQ), nunca «Usuario 1».

Componentes del DESIGN.md §7 que usa: Botón (§7.1), Campo de formulario (§7.2), Aviso (§7.10), Estados de pantalla (§7.15) y la tabla de la Fila del tablero (§7.14) como base. Tokens nuevos: ninguno.

## 5. Archivos

| Archivo | Cambio | Para qué |
| --- | --- | --- |
| `supabase/functions/usuarios/index.ts` | Nuevo | Función de servidor: `crear` (usuario de Auth con contraseña, correo confirmado, perfil en `app_metadata`) y `eliminar` (desactiva, quita de tareas no iniciadas y bloquea en Auth). Comprueba que quien llama es un administrador activo. |
| `supabase/migrations/20261213000004_usuarios.sql` | Nuevo | Quita el permiso directo de escribir `activo`; `desactivar_usuario()` (solo la service_role) valida A3-06 y S-04-5, quita al usuario de sus tareas abiertas y lo desactiva; trigger que impide pasar a administrador a alguien del staff con tareas abiertas (S-04-6). |
| `supabase/migrations/20261213000005_usuarios_revision.sql` | Nuevo | Revisión adversarial: el perfil nace con su disponibilidad en el mismo paso que la cuenta; `desactivar_usuario()` bloquea las tareas y la fila del administrador para evitar carreras. |
| `supabase/pruebas-rls.sql` | Modificado | Pruebas: el staff no cambia perfiles; nadie escribe `activo` directo; el administrador no se desactiva a sí mismo. |
| `src/data/reglas.ts` | Modificado | `validarUsuario()` (S-04-1, S-04-2) y `motivoParaNoEliminar()` (A3-06, S-04-5). |
| `src/state/Tareas.tsx` | Modificado | `crearUsuario()`, `editarUsuario()` y `eliminarUsuario()`. |
| `src/state/avisos.ts` | Nuevo | Mensaje de éxito que el formulario deja para la lista. |
| `src/pantallas/Usuarios.tsx` | Nuevo | Lista de usuarios. |
| `src/pantallas/FormUsuario.tsx` | Nuevo | Crear y editar usuario. |
| `src/pantallas/AdminMarco.tsx` | Modificado | Enlaces «Tablero» y «Usuarios». |
| `src/App.tsx` | Modificado | Rutas `#/admin/usuarios`, `#/admin/usuarios/nuevo` y `#/admin/usuario/:id`. |
| `docs/specs/04-usuarios/wireframes/` | Nuevo | Wireframes de la lista y del formulario. |
| `README.md`, `docs/deuda-tecnica.md`, `docs/backlog/` | Modificado | Cómo se crean usuarios ahora, DT-05 saldada y HU-04 a HU-06 hechas. |

## 6. Verificación

| # | Cómo se verifica | Resultado esperado |
| --- | --- | --- |
| V-1 | `npm run build` | Sin errores |
| V-2 | `npm run lint` | Sin errores |
| V-3 | Asesor de seguridad de Supabase | Sin alertas nuevas |
| V-4 | `supabase/pruebas-rls.sql` | Todas las filas «ok» |
| V-5 | Crear un usuario de staff desde la app y entrar con él en otra ventana | Entra a «Mis tareas» |
| V-6 | Correo repetido, campos vacíos y contraseña corta | Error debajo de cada campo y no se crea nada |
| V-7 | Cambiar la disponibilidad de alguien con tareas | La lista cambia, sus tareas no, y el formulario de tarea usa la nueva franja |
| V-8 | Eliminar a un usuario que completó una tarea e intentar entrar con él | No puede entrar; la tarea completada sigue con su nombre |
| V-9 | Intentar eliminar a alguien con una tarea en ejecución, y a uno mismo | Se rechaza con el motivo |
| V-10 | Llamar a la función `usuarios` con la sesión de un miembro del staff | Respuesta 403 |
| V-11 | Captura de cada pantalla junto a su wireframe | Coinciden en estructura, textos y estados |

## 7. Resultados

Verificado el 13 de diciembre en la vista previa de Vercel (`spec/04-usuarios`) contra el proyecto de Supabase real, con la sesión del administrador de prueba. Los usuarios de prueba «Camila Andrade (prueba)» y «Mateo Cevallos (prueba)» quedaron eliminados: desactivados y bloqueados, no borrados (R23).

| # | Resultado | Evidencia |
| --- | --- | --- |
| V-1 | ✅ | `npm run build` sin errores |
| V-2 | ✅ | `npm run lint` sin errores ni avisos |
| V-3 | ✅ | Asesor de seguridad: sin alertas nuevas. Siguen las conocidas de la spec 03 (las tres funciones que la app llama a propósito y DT-16). |
| V-4 | ✅ | `supabase/pruebas-rls.sql`: 58 de 58 «ok» (44 de la spec 03 y 14 nuevas), después de aplicar las correcciones de la revisión |
| V-5 | ✅ | Mateo se creó desde la app y entró con su contraseña temporal a «Mis tareas»: [nuevo-usuario-entra.jpg](04-usuarios/capturas/nuevo-usuario-entra.jpg). Desde una ventana de incógnito no se puede, porque Vercel protege las vistas previas: se probó cerrando la sesión del administrador. |
| V-6 | ✅ | Campos vacíos y contraseña vacía: [formulario-errores.jpg](04-usuarios/capturas/formulario-errores.jpg). Correo repetido: [formulario-correo-repetido.jpg](04-usuarios/capturas/formulario-correo-repetido.jpg). No se creó nada. |
| V-7 | ⚠️ Parcial | En la app se cambió la disponibilidad de Camila (sin tareas) y la lista la mostró: [editar-usuario.jpg](04-usuarios/capturas/editar-usuario.jpg). Con alguien con tareas se probó en la base de datos (prueba 45); que sus tareas no cambian sale del diseño: la disponibilidad solo se valida al asignar (`validar_responsable`). |
| V-8 | ⚠️ Parcial | En la base de datos, Camila y Mateo quedaron `activo = false` y bloqueados en Auth. No se probó en el navegador volver a entrar con ellos. Ninguno había completado tareas; que el nombre se conserva lo cubre que el perfil no se borra (prueba 55). |
| V-9 | ✅ | Ana (ejecutando una tarea): [eliminar-en-ejecucion.jpg](04-usuarios/capturas/eliminar-en-ejecucion.jpg). La fila propia no tiene «Eliminar» ([usuarios-lista.jpg](04-usuarios/capturas/usuarios-lista.jpg)) y la base de datos rechaza eliminarse a uno mismo (prueba 51). |
| V-10 | ⏳ Pendiente | No se llamó a la función con la sesión de un miembro del staff. La base de datos rechaza que alguien del staff elimine usuarios aunque llegue al servidor (prueba 52), y la función revisa el perfil antes de hacer nada. |
| V-11 | ✅ | Lista, confirmación ([eliminar-confirmacion.jpg](04-usuarios/capturas/eliminar-confirmacion.jpg)) y formularios coinciden con los wireframes en estructura, textos y estados. |

Prueba final después de las correcciones (13 de diciembre, función `usuarios` versión 4): «Daniela Ruiz (prueba)» se creó como **administradora con 10:00–20:00** y quedó así en la base de datos; Daniela y «Vlentina Proaño» se eliminaron con el nuevo orden (bloquear y después desactivar) y quedaron bloqueadas y desactivadas, no borradas. El teléfono «654135642» ahora muestra su error (S-04-8).

Correcciones durante la verificación: los botones «Editar» y «Eliminar» quedaban uno encima del otro en la tabla, y el error de un campo seguía visible después de corregirlo. Ambos se corrigieron en esta rama. Después, al probar: un correo con punto al final («…@gmail.com.») pasaba la validación y Supabase lo rechazaba con un error general (ahora se marca en el campo); y el teléfono aceptaba cualquier cosa (S-04-8).

La migración 5 se aplicó y la función `usuarios` se volvió a publicar el 13 de diciembre; el asesor de seguridad sigue sin alertas nuevas.

Revisión adversarial (otro agente, sin ver la construcción): `npm run build` y `npm run lint` correctos, sin códigos internos en pantalla, sin literales fuera de los tokens y la `service_role` nunca sale al cliente. Hallazgos y qué se hizo:

| # | Gravedad | Hallazgo | Qué se hizo |
| --- | --- | --- | --- |
| 1 | Media | Si alguien marca su primer paso justo mientras lo eliminan, podía quedar quitado de una tarea ya en ejecución (R7). | Migración 5: `desactivar_usuario()` bloquea sus tareas abiertas antes de revisarlas y solo le quita de las que no han empezado. |
| 2 | Media | Si fallaba el bloqueo en Auth, la pantalla decía «Se eliminó» y no se podía reintentar. | La función bloquea primero y desactiva después; si la desactivación se rechaza, desbloquea. Un usuario ya eliminado no se toca. |
| 3 | Media | El alta guardaba la disponibilidad en un segundo paso: si fallaba, quedaba disponible todo el día (R15). | Primer intento (migración 5): pasar la disponibilidad en `app_metadata` para que `crear_perfil` la use. **No funciona**: al probarlo, Supabase crea la cuenta sin `app_metadata` y la agrega después, así que el perfil nacía como staff y todo el día; con eso, un administrador creado desde la app también quedaba como staff. Corrección final: la función guarda perfil y disponibilidad justo después de crear la cuenta y, si eso falla, borra la cuenta recién creada. |
| 4 | Media | Faltaban el README (cómo publicar la función), DT-05 y el backlog. | Actualizados. |
| 5 | Baja | Dos administradores podían eliminarse entre sí al mismo tiempo. | Migración 5: también se bloquea la fila de quien elimina; Postgres aborta uno de los dos. |
| 6 | Baja | `app_metadata.perfil` no se actualiza al editar el perfil. | Documentado en la migración 5: la fuente de verdad es `perfiles.perfil`; nada lee `app_metadata` después del alta. |
| 7 | Baja | Validación repetida entre `reglas.ts` y la función, sin límite de largo. | Constantes con el mismo valor en los dos lados y nota para mantenerlas iguales; límites de nombre y teléfono (S-04-7). |
| 8 | Baja | El foco se perdía al eliminar, el éxito podía anunciarse dos veces y el estado vacío salía junto al error. | El foco va al aviso de éxito; un solo anuncio; el estado vacío solo sale sin error. |
| 9 | Baja | V-10 pendiente y faltaba la prueba positiva de cambio de perfil. | Prueba positiva agregada. V-10 sigue pendiente (§8). |

## 8. Pendientes

- V-10: llamar a la función `usuarios` con la sesión de alguien del staff y comprobar el 403. El código y la base de datos lo impiden (prueba 52), pero no se probó de punta a punta.
- **Pregunta al cliente:** ¿las credenciales tienen que llegar por correo? Hacerlo exige un servicio de correo propio (con dominio) en Supabase Auth. Mientras tanto, contraseña temporal entregada en persona (decisión del 13 de diciembre).
- **Pregunta al cliente:** confirmar S-04-8 (formato del teléfono).
- **Pregunta al cliente:** confirmar S-04-5 (qué pasa con las tareas de un usuario eliminado) y S-04-3 (el correo no se edita).
- Cambio de contraseña del propio usuario y recuperación: spec 05 (DT-11). Es importante porque el usuario queda con la contraseña temporal.
