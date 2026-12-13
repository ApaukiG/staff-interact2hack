# Presentación al cliente · 2 de diciembre de 2026

**Cliente:** Andrés Parra · **Presentó y tomó nota:** Pedro Apauki Guandinango Vinueza
**Qué se mostró:** prototipo navegable con datos de prueba, según `docs/cliente/guion-demo-avance3.md`.

## Lo que aprobó

- Si un miembro del staff está ejecutando una tarea, el administrador no puede editarla. Confirma la regla R7 del PRD, que el prototipo ya cumple: en el tablero, una tarea en ejecución dice «Bloqueada».

## Lo que pidió cambiar

| # | Lo que dijo el cliente | Dónde | Relación con el PRD |
| --- | --- | --- | --- |
| C-01 | El administrador puede agregar, editar y eliminar usuarios. | Administración de usuarios | Ya está en el PRD (E2, R23), pero falta en el prototipo. |
| C-02 | Agregar una caja de observaciones en el formulario donde el administrador crea la tarea. | Crear tarea | Nuevo. Se agregó al PRD como R30 y se construyó en la spec 01 (`docs/specs/01-observaciones-admin.md`). |
| C-03 | Poder editar los lugares, no solo seleccionarlos de la lista. | Crear tarea (campo Lugar) | Completa P-26: el lugar sigue siendo una lista, pero editable desde el formulario. Se agregó al PRD como R31 y se construye en la spec 02 (`docs/specs/02-lugares.md`). |

## Preguntas que siguen abiertas

- Las preguntas de `docs/cliente/avance3-preguntas.md` no se trataron en la presentación y siguen abiertas.
- Pendiente para la próxima reunión (surgió en la spec 02): ¿se pueden eliminar lugares? Si sí, ¿qué pasa con las tareas de ese lugar?
