# 03 · Base de datos, seguridad e inicio de sesión

**Estado:** En revisión
**Rama:** `spec/03-supabase` · **PR:** pendiente
**Historias:** HU-01 (`docs/backlog/E1-acceso.md`) y la persistencia de HU-07 a HU-09, HU-11 a HU-16 y HU-18

## 1. Historia

**Como** organizador o miembro del staff, **quiero** entrar con mi correo de la universidad y mi contraseña, y que lo que hago quede guardado, **para** usar la herramienta de verdad el día del evento, desde cualquier dispositivo.

Hoy los datos viven en memoria y se pierden al recargar (DT-01), cualquiera entra como administrador (DT-02) y los permisos solo se controlan en la interfaz (DT-03). Esta spec salda las tres deudas.

## 2. Reglas que cubre

| Regla | Qué dice | Cómo se cumple |
| --- | --- | --- |
| R1 | No existe registro público. | La app no tiene opción de registro y el registro público se desactiva en Supabase Auth. |
| R2 | Cada usuario tiene un único perfil: administrador o staff. | Tabla `perfiles` con `perfil in ('admin', 'staff')`, uno por usuario de Auth. |
| R3 | El sistema arranca con un súper administrador que crea al resto. | El primer administrador se crea en el panel de Supabase; la gestión de usuarios desde la app es la spec 04. |
| R6, R8, R24, R28 | Inicio de ejecución, todos los pasos para finalizar, quién completó, urgente se cierra con el primero. | Funciones de base de datos `marcar_paso()` y `finalizar_tarea()`: el staff no escribe directo en las tablas. |
| R7, R16, R21, R25 | En ejecución no se edita; completada no se elimina; eliminar es lógico; la vencida se reasigna. | Políticas RLS de `tareas`: el administrador solo modifica tareas no completadas y no en ejecución (salvo vencidas). No hay `delete`. |
| R14, R18, R27 | El staff ve sus tareas y las urgentes; el administrador ve todas. | Políticas RLS de lectura de `tareas`, `pasos` y `tarea_responsables`. |
| R23 | Un usuario eliminado queda desactivado. | `perfiles.activo`; un perfil inactivo no ve nada. |
| R30, R31 | Observaciones del organizador; lugares editables y sin repetir. | Columna `observaciones_admin`; índice único sobre el nombre normalizado del lugar (salda DT-13). |
| AGENTS §5.6 | `.env.local` fuera del repo; solo la clave pública; RLS en la base de datos. | `.env.local` ignorado por git, `.env.example` sin valores, RLS en todas las tablas. |

Lo que **no** cubre esta spec: gestión de usuarios desde la app (spec 04), recuperación y cambio de contraseña (spec 05), bloqueo «En edición» (R17) y aviso sin conexión (R20, R29). Ver §8.

## 3. Criterios de aceptación

- [x] **DADO** un usuario creado por el administrador, **CUANDO** escribe su correo y contraseña correctos, **ENTONCES** entra al tablero si es administrador o a «Mis tareas» si es staff.
- [x] **DADO** un correo o una contraseña incorrectos, **CUANDO** intenta entrar, **ENTONCES** ve «Correo o contraseña incorrectos.» y sigue en la pantalla de inicio.
- [x] **DADO** que no hay registro público, **CUANDO** alguien abre la app, **ENTONCES** no hay opción para crear una cuenta.
- [x] **DADO** un usuario con la sesión iniciada, **CUANDO** recarga la página, **ENTONCES** sigue dentro y ve sus datos.
- [x] **DADO** una tarea creada por el administrador, **CUANDO** el staff asignado abre la app en otro dispositivo, **ENTONCES** la ve, y al marcar pasos el tablero del administrador se actualiza solo.
- [x] **DADO** un miembro del staff, **CUANDO** intenta leer o modificar por la API una tarea que no es suya ni urgente, **ENTONCES** la base de datos se lo impide.
- [x] **DADO** un miembro del staff, **CUANDO** intenta crear tareas, lugares o cambiar perfiles por la API, **ENTONCES** la base de datos se lo impide.
- [x] **DADO** una tarea en ejecución o completada, **CUANDO** el administrador intenta modificarla por la API, **ENTONCES** la base de datos se lo impide (R7, R16).
- [x] **DADO** pasos sin marcar, **CUANDO** el staff llama a `finalizar_tarea()`, **ENTONCES** la base de datos la rechaza (R8).
- [x] **DADO** un usuario con sesión, **CUANDO** pulsa «Salir» o «Cerrar sesión», **ENTONCES** vuelve a la pantalla de inicio y ya no ve datos.
- [x] Todo lo que funcionaba con datos de prueba (specs 01 y 02, tablero, ejecución, historial) sigue funcionando con datos guardados.

## 4. Pantallas

| Pantalla | Ruta | Wireframe |
| --- | --- | --- |
| Inicio de sesión (celular y escritorio) | `#/` | [inicio-sesion.png](03-supabase/wireframes/inicio-sesion.png) |

- Reemplaza la pantalla de «modo demo». Kicker «Staff · Interact2Hack», título «Entrar», campos «Correo de la universidad» y «Contraseña», botón primario «Entrar».
- Debajo, en texto suave: «Tu cuenta la crea el organizador del evento.» (R1). No hay enlace de registro.
- Error de credenciales: Aviso de error (§7.10) arriba del botón, con `role="alert"`.
- Mientras se verifica: el botón dice «Entrando…» y queda con `aria-disabled`.
- Mientras cargan los datos de una pantalla: estado «Cargando» del DESIGN.md §7.15.

Componentes del DESIGN.md §7 que usa: Botón (§7.1), Campo de formulario (§7.2), Aviso (§7.10) y Estados de pantalla (§7.15). Tokens nuevos: ninguno.

## 5. Archivos

| Archivo | Cambio | Para qué |
| --- | --- | --- |
| `supabase/migrations/20261212000001_esquema_inicial.sql` | Nuevo | Tablas, RLS, triggers, funciones y lugares de P-26 |
| `supabase/migrations/20261212000002_funciones_privadas.sql` | Nuevo | Funciones de apoyo al esquema `privado` (asesor de seguridad) |
| `supabase/datos-demo.sql` | Nuevo | Tareas de ejemplo del Interact2Hack (se carga una vez) |
| `supabase/pruebas-rls.sql` | Nuevo | 23 pruebas de seguridad que se deshacen al terminar |
| `src/lib/supabase.ts` | Nuevo | Cliente de Supabase con la URL y la clave pública desde variables de entorno |
| `src/state/Tareas.tsx`, `src/state/contexto.ts` | Modificado | Sesión, carga de datos, acciones contra la base de datos y actualización en tiempo real |
| `src/pantallas/Inicio.tsx` | Modificado | Formulario de inicio de sesión |
| `src/pantallas/FormTarea.tsx`, `DetalleTarea.tsx`, `MisTareas.tsx`, `Historial.tsx`, `Tablero.tsx`, `StaffMarco.tsx`, `src/components/EditorLugares.tsx` | Modificado | Acciones asíncronas con errores de la base de datos en español; estado «Cargando» |
| `src/components/EstadoCargando.tsx` | Nuevo | Estado «Cargando» del DESIGN.md §7.15 |
| `src/components/DeslizaFinalizar.tsx` | Modificado | Finaliza también con un gesto rápido y una sola vez |
| `src/data/reglas.ts` | Modificado | `disponibleA()` usa la hora de Ecuador, igual que la base de datos |
| `src/App.tsx` | Modificado | Rutas según la sesión y el perfil |
| `src/data/tipos.ts` | Modificado | Tipos alineados con las tablas |
| `src/data/demo.ts` | Eliminado | Ya no hay datos de prueba en memoria; los datos iniciales viven en la base de datos |
| `src/pantallas/*Marco.tsx`, `Cuenta.tsx` | Modificado | «Salir» y «Cerrar sesión» cierran la sesión real |
| `.env.example`, `README.md`, `AGENTS.md` | Nuevo / Modificado | Variables sin valores; cómo configurar Supabase; stack y verificación actualizados |
| `docs/backlog/E1-acceso.md`, `docs/backlog/README.md`, `docs/deuda-tecnica.md`, `docs/specs/README.md` | Modificado | Estados de historias y deudas saldadas |

## 6. Verificación

| # | Cómo se verifica | Resultado esperado |
| --- | --- | --- |
| V-1 | `npm run build` y `npm run lint` | Sin errores ni advertencias |
| V-2 | Asesor de seguridad de Supabase (`get_advisors`) | Sin alertas de tablas sin RLS ni funciones inseguras |
| V-3 | Pruebas SQL con el rol `authenticated` y el id de cada usuario de prueba | Staff: no ve tareas ajenas, no crea tareas, no finaliza con pasos pendientes; admin: no edita tareas en ejecución ni completadas |
| V-4 | Iniciar sesión con credenciales correctas e incorrectas | Entra según su perfil / ve el error |
| V-5 | Recorrido completo con dos navegadores: el administrador crea y asigna; el staff marca y finaliza | Los datos persisten al recargar y el tablero se actualiza sin recargar |
| V-6 | Pruebas de las specs 01 y 02 adaptadas a la base de datos | Siguen pasando |
| V-7 | Las 16 verificaciones D-01 a D-16 del DESIGN.md | Todas correctas, sin errores de consola |
| V-8 | Captura del inicio de sesión junto a su wireframe | Coinciden |
| V-9 | `git ls-files` | No hay `.env.local` ni claves `service_role` en el repo |

## 7. Resultados

| # | Resultado | Evidencia |
| --- | --- | --- |
| V-1 | ✅ | `npm run build` y `npm run lint` sin errores ni advertencias |
| V-2 | ✅ con nota | Asesor de seguridad: de 9 avisos iniciales quedan 3 intencionales. `marcar_paso()` y `finalizar_tarea()` se llaman con sesión de staff y `guardar_tarea()` con sesión de administrador; las tres validan por dentro quién llama y bloquean la tarea antes de decidir. Las demás funciones están en el esquema `privado`. Queda el aviso de contraseñas filtradas, que depende del plan de Supabase: DT-16 |
| V-3 | ✅ | 44/44 pruebas de `supabase/pruebas-rls.sql`. El staff no ve ni toca tareas ajenas, ve todas las urgentes (R18), no crea tareas ni lugares, no se cambia de perfil, no marca pasos directo en la tabla, no finaliza con pasos pendientes y no finaliza dos veces la misma tarea (R28). El administrador no marca, mueve ni agrega pasos de una tarea en ejecución, no escribe las observaciones del staff ni quién completó, no edita tareas en ejecución ni completadas, no elimina ni retitula una vencida en ejecución pero sí la reprograma conservando el avance (R25), no asigna staff no disponible (R15), no guarda tareas sin pasos, no repite lugares (R31) y no se desactiva ni se quita el perfil. Quien pide «admin» al registrarse queda como staff; un usuario desactivado no ve nada; nadie borra; sin sesión no se ve nada |
| V-4 | ✅ | Contraseña incorrecta: «Correo o contraseña incorrectos.»; correcta: el administrador entra al tablero y el staff a «Mis tareas» |
| V-5 | ✅ | En el navegador de la computadora de Pedro: el administrador creó «Recibir a los mentores en Casa Blanca» y la asignó a Ana; con el tablero abierto, Ana marcó un paso y el tablero pasó la tarea a «En ejecución · Bloqueada» sin recargar; como Ana, se marcó el segundo paso, se escribió una observación y se finalizó; la tarea aparece en su historial. Al recargar, la sesión y los datos siguen; sin sesión, cualquier ruta lleva al inicio de sesión; el staff que escribe `#/admin` vuelve a «Mis tareas» |
| V-6 | ✅ con nota | El recorrido de las specs 01 y 02 se repitió a mano con la base de datos. Las pruebas automáticas de esas specs usaban datos en memoria y no llegan a Supabase desde el entorno de pruebas: queda como DT-14 |
| V-7 | ✅ | D-01, D-02 y D-16 por búsqueda en el código; en el navegador: sin controles de menos de 48 px, sin textos de menos de 13 px, sin desplazamiento horizontal a 375 px |
| V-8 | ✅ | [inicio-sesion.jpg](03-supabase/capturas/inicio-sesion.jpg) coincide con el wireframe; además [mis-tareas-ana.jpg](03-supabase/capturas/mis-tareas-ana.jpg) y [detalle-ana.jpg](03-supabase/capturas/detalle-ana.jpg) con datos reales |
| V-9 | ✅ | `git ls-files` solo muestra `.env.example`, sin valores; ninguna clave secreta en el repo |

**Después de la revisión adversarial** se repitió la verificación en el navegador de Pedro con la migración 3 aplicada. El tablero del administrador carga con datos reales y guardar una tarea funciona con la nueva `guardar_tarea()`. Ana marcó un paso de «Probar el internet del Da Vinci»: se guardó en la base de datos y la tarea pasó a «En ejecución». No hubo errores nuevos en la consola. El modo «solo reasignar» del formulario está cubierto por las pruebas 37 a 40, pero no se vio en el navegador porque no había una tarea vencida en ejecución. «Probar el internet del Da Vinci» lo será después de las 10:00 del 13 de diciembre.

**Error encontrado durante la verificación y corregido:** el deslizador no finalizaba con un gesto rápido, porque al soltar leía un avance viejo. Ahora calcula el avance con la posición final del gesto y finaliza una sola vez.

### Revisión adversarial

Un agente distinto revisó el diff contra esta spec, el PRD y el DESIGN.md con foco en seguridad. Confirmó que el staff no ve tareas ni perfiles ajenos, que no se pueden falsificar las columnas protegidas y que dos personas no pueden finalizar la misma tarea. Encontró 16 problemas; todos se corrigieron en la migración `20261213000003_endurecer_permisos.sql`, en el frontend o en la documentación:

| # | Severidad | Hallazgo | Cómo se resolvió |
| --- | --- | --- | --- |
| 1 | Alta | El administrador podía marcar pasos, moverlos o agregarlos a una tarea en ejecución escribiendo directo en `pasos` por la API, saltándose R6, R7, R16 y R25 | Permisos por columna en `pasos` (el administrador solo escribe `texto` y `orden`) y políticas que exigen una tarea que no ha empezado. Pruebas 20 a 22 |
| 2 | Media | `crear_perfil` leía el perfil de `user_metadata`, que escribe quien se registra: alguien podía crearse como administrador si se reactivaba el registro | El perfil de administrador solo sale de `app_metadata`, que solo escribe el servidor. Prueba 41 |
| 3 | Media | En una tarea vencida que ya empezó, el administrador podía cambiar título, lugar, pasos o eliminarla (R7) | `tarea_editable` exige que no haya empezado; la nueva `tarea_reasignable` permite solo vencimiento y responsables; un trigger rechaza los demás cambios. El formulario muestra solo esos dos campos. Pruebas 37 a 40 |
| 4 | Media | `guardar_tarea` decidía sin bloquear la fila: podía guardar sobre una tarea que el staff acababa de empezar. Además aceptaba tareas sin pasos | Bloquea la tarea con `for update`, revisa que exista y pide al menos un paso. Prueba 27 |
| 5 | Media | Si la primera carga fallaba, la app mostraba «Tu cuenta no está activa» | Mensaje «No se pudieron cargar los datos» con el botón «Reintentar» |
| 6 | Media | Un usuario desactivado que todavía podía leer su perfil entraba a pantallas vacías | La app revisa `activo` y muestra el aviso de cuenta inactiva. Pruebas 42 y 43 |
| 7 | Media | El staff al que le quitaban una tarea no se enteraba hasta recargar | Se vuelve a leer todo al volver a la pestaña y al recuperar la conexión |
| 8 | Baja | Una carga lenta del usuario anterior podía terminar después de cambiar de sesión | Cada sesión tiene su número y las cargas viejas se descartan; el canal de tiempo real depende del usuario |
| 9 | Baja | El administrador podía cambiar `creada_en`, `observaciones` o `completada_por` en tareas | Permisos por columna en `tareas` y `creada_en` protegida en el trigger. Pruebas 23 y 24 |
| 10 | Baja | El administrador podía cambiar el correo de un perfil o desactivarse a sí mismo | Permisos por columna en `perfiles` y trigger `proteger_perfil`. Pruebas 30 a 32 |
| 11 | Baja | Si finalizar fallaba con una excepción, el deslizador quedaba trabado | `try/finally` en `DeslizaFinalizar` |
| 12 | Baja | Los errores de permisos por columna llegaban en inglés; al iniciar sesión, cualquier error decía «Correo o contraseña incorrectos» | `mensajeDe` traduce «permission denied»; inicio de sesión distingue demasiados intentos, cuenta sin confirmar y otros errores |
| 13 | Baja | Realtime no aplica RLS a los delete: un borrado en `tarea_responsables` mostraba a cualquier staff quién estaba asignado | `tarea_responsables` sale de la publicación; sus cambios llegan como cambio en `tareas` |
| 14 | Baja | R14 en el PRD decía que el staff solo ve lo asignado, pero R18 abre las urgentes a todos | R14 y R25 reescritas en el PRD |
| 15 | Baja | Faltaban pruebas de R18, R28, los pasos del administrador, el registro con metadatos y el usuario desactivado; la spec afirmaba más de lo probado | 21 pruebas nuevas (44 en total) y V-3 corregido |
| 16 | Baja | Los scripts del repositorio tenían los correos reales de los usuarios de prueba | Correos de ejemplo definidos una sola vez arriba de cada script; el README explica cómo cambiarlos |

## 8. Pendientes

- Gestión de usuarios desde la app (C-01, HU-04 a HU-06): spec 04. Mientras tanto, los usuarios se crean en el panel de Supabase.
- Recuperar y cambiar la contraseña (HU-02, HU-03): spec 05.
- Bloqueo «En edición» entre administradores (R17, HU-17).
- Aviso y bloqueo sin conexión (R20, R29).
