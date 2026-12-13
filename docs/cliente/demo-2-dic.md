# Presentación al cliente · 2 de diciembre de 2026

**Cliente:** Andrés Parra · **Presentó y tomó nota:** Pedro Apauki Guandinango Vinueza
**Qué se mostró:** prototipo navegable con datos de prueba, según `docs/cliente/guion-demo-avance3.md`.

## Lo que aprobó

- Si un miembro del staff está ejecutando una tarea, el administrador no puede editarla. Confirma la regla R7 del PRD, que el prototipo ya cumple: en el tablero, una tarea en ejecución dice «Bloqueada».

## Lo que pidió cambiar

| # | Lo que dijo el cliente | Dónde | Relación con el PRD |
| --- | --- | --- | --- |
| C-01 | El administrador puede agregar, editar y eliminar usuarios. | Administración de usuarios | Ya estaba en el PRD (E2, R23). Construido en la spec 04 (`docs/specs/04-usuarios.md`, PR #8) y la entrega de credenciales en la spec 05 (`docs/specs/05-mensaje-credenciales.md`, PR #9). |
| C-02 | Agregar una caja de observaciones en el formulario donde el administrador crea la tarea. | Crear tarea | Nuevo. Se agregó al PRD como R30 y se construyó en la spec 01 (`docs/specs/01-observaciones-admin.md`, PR #4). |
| C-03 | Poder editar los lugares, no solo seleccionarlos de la lista. | Crear tarea (campo Lugar) | Completa P-26: el lugar sigue siendo una lista, pero editable desde el formulario. Se agregó al PRD como R31 y se construyó en la spec 02 (`docs/specs/02-lugares.md`, PR #5). |

## Preguntas que siguen abiertas

- Las preguntas de `docs/cliente/avance3-preguntas.md` no se trataron en la presentación y siguen abiertas.
- Pendiente para la próxima reunión (surgió en la spec 02): ¿se pueden eliminar lugares? Si sí, ¿qué pasa con las tareas de ese lugar?

## Seguimiento · 13 de diciembre de 2026

Los tres cambios que pidió el cliente ya están construidos y publicados en <https://staff-interact2hack.vercel.app>.

Al construirlos salieron decisiones que tomó Pedro y que hay que confirmar con el cliente en la próxima reunión:

| # | Pregunta | Lo que se construyó mientras tanto | Dónde |
| --- | --- | --- | --- |
| SG-01 | ¿Le sirve recibir las credenciales por WhatsApp hasta que exista el envío por correo? (P-18 dice «en correo… también se podría enviar por WhatsApp») | El administrador escribe una contraseña temporal y la app arma un mensaje listo para WhatsApp. El correo llega con la recuperación de contraseña (spec 06). | Specs 04 y 05 |
| SG-02 | Al eliminar a un usuario, ¿qué pasa con sus tareas? | Se le quita de las tareas que no han empezado (si se quedan sin nadie, pasan a «No asignada»). No se puede eliminar a quien está ejecutando una tarea. | Spec 04, S-04-5 |
| SG-03 | ¿El correo de un usuario se puede cambiar después de crearlo? | No: es su usuario para entrar. Si está mal, se elimina y se crea de nuevo. | Spec 04, S-04-3 |
| SG-04 | ¿Qué formato de teléfono se acepta? | Celular de Ecuador (09 y 8 dígitos más) o número con «+» y código de país, por si llega staff de otro país. | Spec 04, S-04-8 |
| SG-05 | ¿Está bien que un administrador no pueda eliminarse a sí mismo? (es A3-06) | El sistema lo impide. | Spec 04 |
