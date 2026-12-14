# 07 · Bloqueo «En edición» entre administradores

**Estado:** En revisión
**Rama:** `spec/07-bloqueo-edicion` · **PR:** #15
**Historias:** HU-17 (`docs/backlog/E5-tablero.md`)

## 1. Historia

**Como** administrador, **quiero** saber si otro administrador está editando una tarea, **para** no pisar sus cambios.

Ejemplo real: Andrés abre «Revisar sonido y proyector» para cambiarle los responsables. Al mismo tiempo, Pedro mira el tablero: en esa fila ve «En edición por Andrés» y el botón «Editar» deshabilitado. Cuando Andrés guarda o cancela, la fila vuelve a poder editarse sin recargar.

## 2. Reglas que cubre

| Regla | Qué dice | Cómo se cumple |
| --- | --- | --- |
| R17 | Dos administradores no pueden editar la misma tarea a la vez; se usa un estado «En edición». | Al abrir el formulario de una tarea existente, la app pide la marca de edición a la base de datos (`tomar_edicion()`). Si otro administrador la tiene vigente, el formulario no se abre. La base de datos rechaza cualquier cambio a esa tarea (sus datos, pasos o responsables) de otro administrador mientras la marca esté vigente, aunque se llame a la API directamente. |
| P-24 | «Uno de los dos admins empieza a editar la tarea, el otro admin no debería poder editar.» | Gana quien abre el formulario primero. |
| DESIGN.md §5.1, §7.10, §7.14 | Marca «En edición por Andrés» con candado en `--color-texto-suave` (solo escritorio); aviso «Esta tarea está en edición por Andrés.»; fila con la marca y «Editar» deshabilitado. | Se usan tal cual: la marca ya tenía estilo (`.m-edicion`) y el icono `candado` ya existía. |
| R7, R16 | Una tarea en ejecución o completada no se edita. | No cambian: el bloqueo solo aplica a las tareas que ya se podían editar o reasignar. |
| DT-07 | Faltaba el bloqueo; se saldaría con una marca en la base de datos con caducidad. | Se salda con esta spec (S-07-1). |

### Supuestos de esta spec

- **S-07-1. Caducidad.** La marca dura **90 segundos** y el formulario la renueva cada **30 segundos** mientras está abierto. Si el administrador cierra la pestaña, se queda sin conexión o se le apaga la computadora, la tarea se libera sola a los 90 segundos como máximo. El cliente no lo dijo: es la forma más simple de que una tarea no quede bloqueada para siempre.
- **S-07-2. Quién gana.** Gana quien abre el formulario primero. No hay forma de «quitarle» la tarea a otro administrador: si la necesita, espera a que la suelte o le avisa fuera de la app (igual que P-28 para la disponibilidad).
- **S-07-3. Qué se bloquea.** Editar, reasignar (R25) y eliminar una tarea existente. Crear una tarea nueva no se bloquea. El staff no se ve afectado: sigue marcando pasos y finalizando aunque un administrador esté editando.
- **S-07-4. Si se pierde la marca.** Si el formulario no pudo renovarla a tiempo (sin conexión más de 90 segundos) y otro administrador la tomó, el formulario lo avisa y la base de datos no deja guardar. Lo que se escribió no se guarda.
- **S-07-5. Al guardar o cancelar** la marca se suelta enseguida. Al cerrar la pestaña, la app intenta soltarla; si no alcanza, caduca (S-07-1).

Lo que **no** cubre esta spec: avisar al otro administrador cuando la tarea se libera (el tablero ya se actualiza en tiempo real), un botón para quitar la marca a otro administrador (S-07-2) ni mostrar el bloqueo en el celular del staff (DESIGN.md §5.1: solo escritorio).

## 3. Criterios de aceptación

- [ ] **DADO** una tarea que otro administrador está editando, **CUANDO** la veo en el tablero, **ENTONCES** muestra «En edición por …» con el candado y su botón «Editar» (o «Asignar») está deshabilitado, con el motivo en texto.
- [ ] **DADO** que el otro administrador guarda o cancela, **CUANDO** se actualiza el tablero (en tiempo real, sin recargar), **ENTONCES** la tarea vuelve a poder editarse.
- [ ] **DADO** que el otro administrador cerró la pestaña sin guardar ni cancelar, **CUANDO** pasan 90 segundos, **ENTONCES** la tarea vuelve a poder editarse (S-07-1).
- [ ] **DADO** una tarea que otro administrador está editando, **CUANDO** abro su formulario por la dirección (`#/admin/tarea/:id`), **ENTONCES** veo «Esta tarea está en edición por ….» y no veo el formulario; cuando el otro la suelta, el formulario se abre solo.
- [ ] **DADO** una tarea que otro administrador está editando, **CUANDO** intento guardarla, reasignarla o eliminarla llamando a la base de datos directamente, **ENTONCES** se rechaza con «Esta tarea está en edición por ….» y no cambia nada.
- [ ] **DADO** que estoy editando una tarea y perdí la marca (S-07-4), **CUANDO** el formulario lo detecta, **ENTONCES** veo un aviso de error que lo explica y al guardar la base de datos no lo permite.
- [ ] **DADO** que estoy editando una tarea, **CUANDO** alguien del staff marca un paso de otra tarea o de esta, **ENTONCES** su cambio se guarda normalmente (S-07-3).
- [ ] **DADO** el formulario de una tarea nueva, **CUANDO** lo abro, **ENTONCES** no se pide ninguna marca.
- [ ] **DADO** que soy staff, **CUANDO** consulto la tabla de marcas por la API, **ENTONCES** no veo ninguna fila.

## 4. Pantallas

| Pantalla | Ruta | Wireframe |
| --- | --- | --- |
| Tablero con una fila en edición (escritorio) | `#/admin` | [tablero-en-edicion.png](07-bloqueo-edicion/wireframes/tablero-en-edicion.png) |
| Formulario de una tarea en edición por otro (escritorio) | `#/admin/tarea/:id` | [formulario-en-edicion.png](07-bloqueo-edicion/wireframes/formulario-en-edicion.png) |

- **Tablero (§7.14).** En la columna Estado, junto a la Insignia y la Marca de tiempo, va la marca «En edición por Andrés» con el candado, en `--color-texto-suave`. En la columna Acción, el botón «Editar» (o «Asignar») se ve deshabilitado (`aria-disabled="true"`), y su motivo es esa marca (`aria-describedby`).
- **Formulario.** Encima del título va el enlace «Tablero» y el kicker de siempre. Si otro administrador tiene la tarea: Aviso de información (§7.10) «Esta tarea está en edición por Andrés.» con la nota «Se abrirá sola cuando la suelte.», y el botón «Volver al tablero». Si pierdo la marca mientras edito: Aviso de error arriba del formulario, en una región `role="alert"`.
- Mientras se pide la marca, el formulario muestra el estado de carga de siempre (`EstadoCargando`).

Componentes del DESIGN.md §7 que usa: Insignia y Marca de tiempo (§7.3, §7.4), Aviso (§7.10), Botón (§7.1) y Fila del tablero (§7.14). Tokens nuevos: ninguno.

## 5. Archivos

| Archivo | Cambio | Para qué |
| --- | --- | --- |
| `supabase/migrations/20261214000008_bloqueo_edicion.sql` | Nuevo | Tabla `ediciones`, RLS, funciones `tomar_edicion()` y `soltar_edicion()`, trigger `respetar_edicion` en tareas, pasos y responsables, y Realtime |
| `supabase/pruebas-rls.sql` | Modificado | Pruebas de R17 |
| `src/data/tipos.ts` | Modificado | Tipo `Edicion` |
| `src/data/reglas.ts` | Modificado | `edicionDeOtro()` y constantes de S-07-1 (R17) |
| `src/state/contexto.ts`, `src/state/Tareas.tsx` | Modificado | Lee las marcas, las escucha en tiempo real y expone `tomarEdicion()` y `soltarEdicion()` |
| `src/state/edicion.ts` | Nuevo | `useEdicion()`: toma, renueva y suelta la marca mientras el formulario está abierto |
| `src/pantallas/Tablero.tsx` | Modificado | Marca «En edición por …» y «Editar» deshabilitado |
| `src/components/Estado.tsx` | Modificado | Componente `MarcaEdicion` (§5.1) |
| `src/pantallas/FormTarea.tsx` | Modificado | Pide la marca; aviso si otro la tiene o si se pierde |
| `docs/backlog/E5-tablero.md`, `docs/backlog/README.md` | Modificado | HU-17 pasa a «En spec» |
| `docs/specs/README.md` | Modificado | Índice de specs |
| `docs/deuda-tecnica.md` | Modificado | DT-07 saldada (al aplicar la migración) |

## 6. Verificación

| # | Cómo se verifica | Resultado esperado |
| --- | --- | --- |
| V-1 | `npm run build` | Sin errores |
| V-2 | `npm run lint` | Sin errores ni advertencias |
| V-3 | Todas las migraciones y `supabase/pruebas-rls.sql` en una base de datos de prueba | Todas las pruebas «ok», las de antes y las nuevas de R17 |
| V-4 | Dos navegadores con dos administradores: A abre la tarea; B mira el tablero | B ve «En edición por …» y «Editar» deshabilitado |
| V-5 | A cancela (o guarda) | En el tablero de B la fila vuelve a tener «Editar», sin recargar |
| V-6 | A abre la tarea y cierra la pestaña | A los 90 segundos como máximo, B puede editarla |
| V-7 | B abre `#/admin/tarea/:id` mientras A la edita | Aviso «Esta tarea está en edición por ….»; cuando A cancela, el formulario se abre solo |
| V-8 | Ana (staff) marca un paso de la tarea que A está editando | Se guarda normalmente |
| V-9 | Asesor de seguridad de Supabase | Sin alertas nuevas |
| V-10 | Captura del tablero y del formulario junto a sus wireframes | Coinciden en estructura, textos y estados |

## 7. Resultados

Verificado el 14 de diciembre de 2026 por el agente: primero en su propio entorno y, con el permiso de Pedro, en el proyecto de Supabase, donde aplicó la migración. No tuvo un navegador.

| # | Resultado | Evidencia |
| --- | --- | --- |
| V-1 | ✅ | `npm run build` sin errores |
| V-2 | ✅ | `npm run lint` (oxlint) sin errores ni advertencias |
| V-3 | ✅ | Postgres 16 local con todas las migraciones y `datos-demo.sql`: 84 pruebas «ok», 0 fallas (66 de antes y 18 nuevas de R17) |
| V-3 en Supabase | ✅ | Migración aplicada el 14 dic. Prueba de R17 en una transacción que se deshace (sin datos basura): 12 de 12 «ok» (A toma; B no toma, no guarda, no cambia pasos ni escribe la marca; el staff no ve ni toma marcas y sí marca pasos; el dueño guarda y suelta; sin sesión no toma). Después: 0 marcas, nada cambió |
| V-4 a V-8 | Pendiente | Dos navegadores con dos administradores activos; hoy hay uno solo activo. Los hace Pedro |
| V-9 | ✅ | Asesor de seguridad: sin errores. Solo el aviso de siempre de funciones `security definer` que llama un usuario con sesión, ahora también para `tomar_edicion` y `soltar_edicion`; es a propósito, como `guardar_tarea`: cada una comprueba que sea administrador |
| V-10 | Pendiente | Capturas junto a `07-bloqueo-edicion/wireframes/` |

Revisión adversarial (un agente aparte, solo lectura, sobre el diff contra la spec, el PRD y el DESIGN.md):

| Hallazgo | Gravedad | Qué se hizo |
| --- | --- | --- |
| El formulario que «se abre solo» se armaba con los datos de antes del guardado del otro administrador: al guardar, los pisaba. | Alta | Corregido: el formulario se monta recién con la marca y antes relee los datos (`FormTarea.tsx`, `edicion.ts`). |
| Al cerrar y abrir rápido la misma tarea, el «soltar» viejo podía llegar después del «tomar» nuevo. | Media | Corregido: tomar y soltar van en fila por tarea (`edicion.ts`). |
| Mientras A guardaba, B podía tomar la marca y leer datos a medio guardar. | Media | Corregido: el trigger bloquea la fila de la marca hasta el final del guardado; quien la pide espera. |
| El tablero compara la caducidad con el reloj de la computadora. | Media | Anotado (DT-20). El formulario no depende de eso: la base de datos decide. |
| Al eliminar un usuario, la función del servidor quita sus asignaciones aunque otra persona tenga la marca. | Media | Anotado (DT-21). Es la única excepción; el administrador que edita ve el cambio al guardar. |
| Borrar un perfil fallaba si tenía marcas viejas. | Baja | Corregido: `on delete set null`. |
| Al volver a la página desde la memoria del navegador, la marca ya estaba suelta. | Baja | Corregido: se vuelve a pedir en `pageshow`. |
| Se podían marcar tareas en ejecución o completadas por la API. | Baja | Corregido: `tomar_edicion` exige `tarea_reasignable` (R7, R16), con prueba nueva. |
| Si una tarea se borrara de verdad, Realtime avisaría del borrado de su marca sin RLS. | Baja | Sin cambio: las tareas solo se eliminan con `eliminada = true`. |

## 8. Pendientes

Para Pedro, en este orden:

1. ~~Aplicar la migración en Supabase~~: hecho el 14 dic.
2. Probar V-4 a V-8 con dos administradores en dos navegadores (hace falta un segundo administrador activo).
3. Tomar las capturas del tablero y del formulario junto a sus wireframes (V-10) y completar esta sección.

Fuera de esta spec: quitarle la marca a otro administrador (S-07-2 lo descarta), el desfase de reloj del tablero (DT-20) y la excepción al eliminar usuarios (DT-21).
