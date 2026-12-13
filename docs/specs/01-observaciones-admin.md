# 01 · Observaciones del organizador al crear la tarea

**Estado:** En revisión
**Rama:** `spec/01-observaciones-admin` · **PR:** pendiente
**Historias:** HU-10 (`docs/backlog/E3-tareas.md`)

## 1. Historia

**Como** administrador, **quiero** escribir observaciones al crear o editar una tarea, **para** darle al staff indicaciones que no son pasos del checklist.

Ejemplo real: en «Revisar sonido y proyector», la observación «El control del proyector está en la bodega del segundo piso; pide la llave en seguridad» no es un paso que se marca, sino un dato que el staff necesita antes de empezar.

## 2. Reglas que cubre

| Regla | Qué dice | Cómo se cumple |
| --- | --- | --- |
| C-02 | El cliente pidió una caja de observaciones en el formulario donde el administrador crea la tarea (presentación del 2 de diciembre). | Área de texto «Observaciones para el staff (opcional)» en el formulario de tarea. |
| R30 (nueva) | Al crear o editar una tarea, el administrador puede escribir observaciones para el staff; el campo es opcional. | Se agrega al PRD en esta spec, con origen C-02. |
| R22 | Las observaciones del staff al completar siguen siendo suyas y opcionales. | No cambian: son un campo distinto (`observaciones`) del de esta spec (`observacionesAdmin`). |
| R7 | Una tarea en ejecución no se puede editar ni eliminar. | Las observaciones solo se escriben en el formulario, que ya está bloqueado para tareas en ejecución. |
| — | El prototipo tampoco deja editar una tarea completada. | Ninguna regla del PRD lo pide (R16 solo prohíbe eliminarlas): es un comportamiento previo que se anota en §8 para confirmarlo con el cliente. |

Lo que **no** cubre esta spec: mostrar las observaciones en el tablero del administrador; límite de caracteres (el cliente no lo pidió). Ver §8.

## 3. Criterios de aceptación

- [x] **DADO** el formulario de nueva tarea, **CUANDO** el administrador escribe observaciones y guarda, **ENTONCES** se guardan con la tarea.
- [x] **DADO** el formulario sin observaciones, **CUANDO** guarda, **ENTONCES** la tarea se guarda igual: el campo es opcional y no muestra error.
- [x] **DADO** observaciones que solo tienen espacios, **CUANDO** guarda, **ENTONCES** se guardan como vacías.
- [x] **DADO** una tarea con observaciones del organizador, **CUANDO** el administrador la edita, **ENTONCES** el campo muestra el texto guardado y puede cambiarlo o borrarlo.
- [x] **DADO** una tarea con observaciones del organizador, **CUANDO** el staff la abre en su celular, **ENTONCES** las ve antes del checklist, con el título «Observaciones del organizador».
- [x] **DADO** una tarea sin observaciones del organizador, **CUANDO** el staff la abre, **ENTONCES** no aparece ningún bloque vacío.
- [x] **DADO** una tarea completada con observaciones del organizador, **CUANDO** el staff la ve en su historial, **ENTONCES** también las ve, separadas de sus propias observaciones.

## 4. Pantallas

| Pantalla | Ruta | Wireframe |
| --- | --- | --- |
| Formulario de tarea (administrador, escritorio) | `#/admin/nueva`, `#/admin/tarea/:id` | [formulario.png](01-observaciones-admin/wireframes/formulario.png) |
| Detalle de la tarea (staff, celular) | `#/tarea/:id` | [detalle-staff.png](01-observaciones-admin/wireframes/detalle-staff.png) |

- **Formulario:** el campo va en la columna izquierda, después de «Pasos del checklist», porque complementa a los pasos. Componente: Campo de formulario (DESIGN.md §7.2), variante área de texto.
- **Detalle del staff:** bloque «Observaciones del organizador» entre el contador y el checklist, sobre `--color-superficie`, con el título en `--texto-kicker` y el texto en `--texto-base`, respetando los saltos de línea. No usa un Aviso (§7.10) porque no es una alerta.
- **Campo del staff:** pasa a rotularse «Tus observaciones (opcional)», para que no se confunda con las del organizador ahora que hay dos tipos de observaciones en la misma pantalla.

Componentes del DESIGN.md §7 que usa: Campo de formulario (§7.2, variante «Observaciones del organizador») y el nuevo bloque «Observaciones del organizador (lectura)» (§7.16). Tokens nuevos: ninguno.

## 5. Archivos

| Archivo | Cambio | Para qué |
| --- | --- | --- |
| `docs/prd/PRD.md` | Modificado | Regla R30, alcance Must, épica E3 y trazabilidad (C-02) |
| `DESIGN.md` | Modificado | Variante del campo en §7.2, rótulo del campo del staff y nueva sección §7.16 |
| `docs/backlog/E3-tareas.md`, `docs/backlog/README.md` | Modificado | HU-10 pasa a «En spec», enlaza esta spec y cubre crear o editar |
| `docs/specs/README.md` | Modificado | Índice de specs |
| `docs/cliente/demo-2-dic.md` | Modificado | C-02 queda cubierto por R30 y esta spec |
| `src/data/tipos.ts` | Modificado | Campo `observacionesAdmin?: string` en `Tarea` |
| `src/data/reglas.ts` | Modificado | `limpiarObservaciones()`: vacías o con solo espacios no se guardan (R22, R30) |
| `src/data/demo.ts` | Modificado | Observaciones del organizador en dos tareas de prueba |
| `src/state/Tareas.tsx` | Modificado | Usa `limpiarObservaciones()` para las del staff (R22) |
| `src/components/NotaOrganizador.tsx` | Nuevo | Bloque de lectura (§7.16) |
| `src/pantallas/FormTarea.tsx` | Modificado | Área de texto en el formulario; se guarda recortada |
| `src/pantallas/DetalleTarea.tsx` | Modificado | Bloque antes del checklist y en la vista completada; «Tus observaciones»; nombre de respaldo si el usuario ya no existe |
| `src/styles/componentes.css` | Modificado | `.nota-organizador` y `.texto-libre` (saltos de línea) con tokens |

## 6. Verificación

| # | Cómo se verifica | Resultado esperado |
| --- | --- | --- |
| V-1 | `npm run build` | Sin errores |
| V-2 | `npm run lint` | Sin errores ni advertencias |
| V-3 | Crear una tarea con observaciones, asignarla a Apauki y abrirla como Apauki | El bloque aparece antes del checklist con el texto exacto |
| V-4 | Crear una tarea sin observaciones y abrirla como staff | No hay bloque vacío y el formulario no mostró error |
| V-5 | Guardar observaciones con solo espacios | La tarea no muestra el bloque |
| V-6 | Editar la tarea y borrar las observaciones | El campo carga el texto; al guardar vacío, el bloque desaparece |
| V-7 | Completar la tarea y verla en el historial | Se ven las observaciones del organizador y las del staff por separado |
| V-7b | Observaciones con dos líneas | Se ven en dos líneas |
| V-8 | Las 16 verificaciones D-01 a D-16 del DESIGN.md (26 comprobaciones en 4 pantallas) | Todas correctas |
| V-9 | Captura de cada pantalla junto a su wireframe | Coinciden en estructura, textos y orden |

## 7. Resultados

| # | Resultado | Evidencia |
| --- | --- | --- |
| V-1 | ✅ | `npm run build` sin errores |
| V-2 | ✅ | `npm run lint` sin errores ni advertencias |
| V-3 | ✅ | El bloque aparece entre el contador y el checklist con el texto exacto · [detalle-staff.png](01-observaciones-admin/capturas/detalle-staff.png) |
| V-4 | ✅ | Sin observaciones: se guarda sin error y no hay bloque |
| V-5 | ✅ | Solo espacios: no hay bloque |
| V-6 | ✅ | Al editar, el campo carga el texto; al borrarlo, el bloque desaparece |
| V-7 | ✅ | Historial con «Observaciones del organizador» y «Tus observaciones» separadas · [historial.png](01-observaciones-admin/capturas/historial.png) |
| V-7b | ✅ | Dos líneas se ven en dos líneas |
| V-8 | ✅ | 26/26 comprobaciones, sin errores de consola ni peticiones externas |
| V-9 | ✅ | [formulario.png](01-observaciones-admin/capturas/formulario.png) y [detalle-staff.png](01-observaciones-admin/capturas/detalle-staff.png) coinciden con sus wireframes en estructura, textos y orden |

Todos los criterios de §3 se cumplen.

**Revisión adversarial** (agente distinto, contra la spec, el PRD, el DESIGN.md y el AGENTS.md): 10 hallazgos y 6 sugerencias. Se resolvieron todos los hallazgos:

| # | Hallazgo | Qué se hizo |
| --- | --- | --- |
| 1 | Se perdían los saltos de línea | `.texto-libre` con `white-space: pre-line` en los dos bloques |
| 2 | Rótulo «Tus observaciones» fuera de la spec y del wireframe | Se documentó en §4 y §5, en el DESIGN.md §7.2 y en el wireframe |
| 3 | V-8 decía 26/26 para 16 verificaciones | Se aclaró: 16 verificaciones, 26 comprobaciones |
| 4 | R16 citada mal | Se citan R7 y R16 como dice el PRD; el bloqueo de completadas va a §8 |
| 5 | Faltaban archivos en §5 | Se agregaron |
| 6 | El bloque de lectura no es un campo de formulario | Nueva sección DESIGN.md §7.16 |
| 7 | HU-10 decía solo «al crear» | Ahora dice «al crear o editar» |
| 8 | C-02 no se actualizó en las notas del cliente | Se marcó como cubierto por R30 y esta spec |
| 9 | Capturas sin commit y formulario recortado | Capturas completas y en el PR; §3 y §7 llenos |
| 10 | Podía decir «Observaciones de undefined» | Texto de respaldo «quien la finalizó» |

De las sugerencias se aplicaron: `useId()` en el bloque, filtro de espacios dentro del componente, `limpiarObservaciones()` en `reglas.ts` y margen superior del bloque. Quedan anotadas en §8: contraste del fondo y acceso del administrador a sus observaciones.

## 8. Pendientes

- Mostrar en el tablero del administrador qué tareas tienen observaciones: no lo pidió el cliente; se pregunta en la próxima reunión.
- Cuando una tarea está en ejecución o completada, el formulario queda bloqueado y el administrador no tiene dónde leer sus observaciones: se resuelve junto con la pregunta anterior.
- Confirmar con el cliente que las observaciones son opcionales (R30 lo asume) y que una tarea completada tampoco se edita.
- Límite de caracteres: el cliente no lo definió.
- Contraste entre `--color-superficie` y `--color-fondo`: el bloque se distingue sobre todo por la barra izquierda. Se revisa en el DESIGN.md, no en esta spec.
