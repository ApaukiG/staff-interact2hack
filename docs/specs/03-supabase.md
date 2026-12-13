# 03 · Base de datos, seguridad e inicio de sesión

**Estado:** En curso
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

- [ ] **DADO** un usuario creado por el administrador, **CUANDO** escribe su correo y contraseña correctos, **ENTONCES** entra al tablero si es administrador o a «Mis tareas» si es staff.
- [ ] **DADO** un correo o una contraseña incorrectos, **CUANDO** intenta entrar, **ENTONCES** ve «Correo o contraseña incorrectos.» y sigue en la pantalla de inicio.
- [ ] **DADO** que no hay registro público, **CUANDO** alguien abre la app, **ENTONCES** no hay opción para crear una cuenta.
- [ ] **DADO** un usuario con la sesión iniciada, **CUANDO** recarga la página, **ENTONCES** sigue dentro y ve sus datos.
- [ ] **DADO** una tarea creada por el administrador, **CUANDO** el staff asignado abre la app en otro dispositivo, **ENTONCES** la ve, y al marcar pasos el tablero del administrador se actualiza solo.
- [ ] **DADO** un miembro del staff, **CUANDO** intenta leer o modificar por la API una tarea que no es suya ni urgente, **ENTONCES** la base de datos se lo impide.
- [ ] **DADO** un miembro del staff, **CUANDO** intenta crear tareas, lugares o cambiar perfiles por la API, **ENTONCES** la base de datos se lo impide.
- [ ] **DADO** una tarea en ejecución o completada, **CUANDO** el administrador intenta modificarla por la API, **ENTONCES** la base de datos se lo impide (R7, R16).
- [ ] **DADO** pasos sin marcar, **CUANDO** el staff llama a `finalizar_tarea()`, **ENTONCES** la base de datos la rechaza (R8).
- [ ] **DADO** un usuario con sesión, **CUANDO** pulsa «Salir» o «Cerrar sesión», **ENTONCES** vuelve a la pantalla de inicio y ya no ve datos.
- [ ] Todo lo que funcionaba con datos de prueba (specs 01 y 02, tablero, ejecución, historial) sigue funcionando con datos guardados.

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
| `supabase/migrations/*.sql` | Nuevo | Esquema, RLS, funciones y datos iniciales de lugares |
| `src/lib/supabase.ts` | Nuevo | Cliente de Supabase con la URL y la clave pública desde variables de entorno |
| `src/state/Tareas.tsx`, `src/state/contexto.ts` | Modificado | Sesión, carga de datos, acciones contra la base de datos y actualización en tiempo real |
| `src/pantallas/Inicio.tsx` | Modificado | Formulario de inicio de sesión |
| `src/App.tsx` | Modificado | Rutas según la sesión y el perfil |
| `src/data/tipos.ts` | Modificado | Tipos alineados con las tablas |
| `src/data/demo.ts` | Eliminado | Ya no hay datos de prueba en memoria; los datos iniciales viven en la base de datos |
| `src/pantallas/*Marco.tsx`, `Cuenta.tsx` | Modificado | «Salir» y «Cerrar sesión» cierran la sesión real |
| `.env.example`, `.gitignore`, `README.md` | Nuevo / Modificado | Variables necesarias sin valores; cómo configurar Supabase |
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
| — | — | — |

Revisión adversarial: pendiente.

## 8. Pendientes

- Gestión de usuarios desde la app (C-01, HU-04 a HU-06): spec 04. Mientras tanto, los usuarios se crean en el panel de Supabase.
- Recuperar y cambiar la contraseña (HU-02, HU-03): spec 05.
- Bloqueo «En edición» entre administradores (R17, HU-17).
- Aviso y bloqueo sin conexión (R20, R29).
