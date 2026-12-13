# 01 · Observaciones del organizador al crear la tarea

**Estado:** En curso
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
| R7, R16 | Una tarea en ejecución o completada no se edita. | Las observaciones solo se escriben en el formulario, que ya está bloqueado en esos estados. |

Lo que **no** cubre esta spec: mostrar las observaciones en el tablero del administrador; límite de caracteres (el cliente no lo pidió). Ver §8.

## 3. Criterios de aceptación

- [ ] **DADO** el formulario de nueva tarea, **CUANDO** el administrador escribe observaciones y guarda, **ENTONCES** se guardan con la tarea.
- [ ] **DADO** el formulario sin observaciones, **CUANDO** guarda, **ENTONCES** la tarea se guarda igual: el campo es opcional y no muestra error.
- [ ] **DADO** observaciones que solo tienen espacios, **CUANDO** guarda, **ENTONCES** se guardan como vacías.
- [ ] **DADO** una tarea con observaciones del organizador, **CUANDO** el administrador la edita, **ENTONCES** el campo muestra el texto guardado y puede cambiarlo o borrarlo.
- [ ] **DADO** una tarea con observaciones del organizador, **CUANDO** el staff la abre en su celular, **ENTONCES** las ve antes del checklist, con el título «Observaciones del organizador».
- [ ] **DADO** una tarea sin observaciones del organizador, **CUANDO** el staff la abre, **ENTONCES** no aparece ningún bloque vacío.
- [ ] **DADO** una tarea completada con observaciones del organizador, **CUANDO** el staff la ve en su historial, **ENTONCES** también las ve, separadas de sus propias observaciones.

## 4. Pantallas

| Pantalla | Ruta | Wireframe |
| --- | --- | --- |
| Formulario de tarea (administrador, escritorio) | `#/admin/nueva`, `#/admin/tarea/:id` | [formulario.png](01-observaciones-admin/wireframes/formulario.png) |
| Detalle de la tarea (staff, celular) | `#/tarea/:id` | [detalle-staff.png](01-observaciones-admin/wireframes/detalle-staff.png) |

- **Formulario:** el campo va en la columna izquierda, después de «Pasos del checklist», porque complementa a los pasos. Componente: Campo de formulario (DESIGN.md §7.2), variante área de texto.
- **Detalle del staff:** bloque «Observaciones del organizador» entre el contador y el checklist, sobre `--color-superficie`, con el título en `--texto-kicker` y el texto en `--texto-base`. No usa un Aviso (§7.10) porque no es una alerta.

Componentes del DESIGN.md §7 que usa: Campo de formulario (§7.2). Tokens nuevos: ninguno. El DESIGN.md §7.2 suma la variante «Observaciones del organizador».

## 5. Archivos

| Archivo | Cambio | Para qué |
| --- | --- | --- |
| `docs/prd/PRD.md` | Modificado | Regla R30, alcance Must, épica E3 y trazabilidad (C-02) |
| `DESIGN.md` | Modificado | Variante «Observaciones del organizador» en §7.2 |
| `docs/backlog/E3-tareas.md`, `docs/backlog/README.md` | Modificado | HU-10 pasa a «En spec» y enlaza esta spec |
| `src/data/tipos.ts` | Modificado | Campo `observacionesAdmin?: string` en `Tarea` |
| `src/data/demo.ts` | Modificado | Observaciones del organizador en una tarea de prueba |
| `src/pantallas/FormTarea.tsx` | Modificado | Área de texto en el formulario; se guarda recortada |
| `src/pantallas/DetalleTarea.tsx` | Modificado | Bloque antes del checklist y en la vista de tarea completada |
| `src/styles/componentes.css` | Modificado | Estilo del bloque `.nota-organizador` con tokens |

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
| V-8 | Auditoría D-01 a D-16 | 26/26 correctas |
| V-9 | Captura de cada pantalla junto a su wireframe | Coinciden en estructura, textos y orden |

## 7. Resultados

| # | Resultado | Evidencia |
| --- | --- | --- |
| — | — | — |

Revisión adversarial: pendiente.

## 8. Pendientes

- Mostrar en el tablero del administrador qué tareas tienen observaciones: no lo pidió el cliente; se pregunta en la próxima reunión.
- Límite de caracteres: el cliente no lo definió.
