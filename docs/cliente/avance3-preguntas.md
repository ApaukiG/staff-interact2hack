# Preguntas para el cliente · Avance 3

**Fecha:** 2 de diciembre de 2026 · **Responsable:** Pedro Apauki Guandinango Vinueza
**Fuentes:** puntos abiertos y supuestos de `docs/prd/PRD.md` §8 y de `DESIGN.md` (S-D1 a S-D4).

Cada respuesta se escribe en la columna «Respuesta del cliente», con sus palabras. Después, cada regla o supuesto afectado se actualiza en el PRD o en el DESIGN.md, en un commit propio.

## 1. Meta de éxito (con cifra)

| # | Pregunta | Propuesta para que elija o corrija | Afecta a | Respuesta del cliente |
| --- | --- | --- | --- | --- |
| A3-01 | ¿Cómo sabremos que la app funcionó en el evento? | Al menos el 90 % de las tareas del evento se asignan y se cierran en la app, y ninguna tarea se asigna solo por WhatsApp. | PRD §3 | |
| A3-02 | ¿Cuántas personas y tareas habrá? | Unos 30 estudiantes de staff, 5 administradores y entre 50 y 100 tareas por día. | PRD §8, pruebas de carga | |

## 2. Reglas que faltan definir

| # | Pregunta | Supuesto actual | Afecta a | Respuesta del cliente |
| --- | --- | --- | --- | --- |
| A3-03 | Al asignar una tarea, ¿con qué hora se compara la disponibilidad del staff: con la de vencimiento, o la tarea necesita también una hora de inicio? | Se compara con la fecha y hora de vencimiento. | R15 | |
| A3-04 | ¿Dónde van las tareas pendientes en el tablero? | En un grupo propio, entre «Sin asignar» y «Completadas». | R13, S-D4 | |
| A3-05 | Dentro de cada grupo del tablero, ¿en qué orden van las tareas? | La que vence primero, arriba. | R13 | |
| A3-06 | ¿Un administrador puede eliminarse a sí mismo? | El sistema no lo permite. | R23 | |
| A3-07 | Si una tarea se marcó como completada por error, ¿alguien puede reabrirla? ¿Quién? | Sin supuesto (punto abierto). R16 solo dice que no se eliminan. | R16 | |
| A3-08 | ¿Habrá administradores con permisos distintos (por ejemplo, solo crear usuarios)? | Sin supuesto (punto abierto). | R2, R27 | |
| A3-09 | ¿Hace falta registrar quién llegó al evento cada día, o basta con la disponibilidad que carga el administrador? | Sin supuesto (punto abierto). | PRD §4 | |

## 3. Contexto del evento

| # | Pregunta | Supuesto actual | Afecta a | Respuesta del cliente |
| --- | --- | --- | --- | --- |
| A3-10 | ¿El evento dura tres días, de viernes a domingo? | Sí. | PRD §1 | |
| A3-11 | ¿Nos comparte los materiales de la identidad visual del Interact2Hack (logo, colores, fuentes)? | Se usa la identidad «Señal Neón» con Big Shoulders Display y Sora. | DESIGN.md | |

## 4. Diseño (validar con lo que ve en pantalla)

| # | Pregunta | Supuesto actual | Afecta a | Respuesta del cliente |
| --- | --- | --- | --- | --- |
| A3-12 | ¿Acepta agregar ámbar y coral a la paleta para «por vencer» y «vencida»? | Sí: la marca no tiene colores de advertencia ni de error. | S-D1 | |
| A3-13 | ¿Acepta un borde de controles un poco más claro que el de la marca, para que se vea bien? | Sí: el borde de la marca no llega al contraste mínimo de 3:1. | S-D2 | |
| A3-14 | En el celular del staff, ¿qué tarea va destacada arriba? | La que está en ejecución; si no hay ninguna, la que vence primero. | S-D3 | |

## 5. Prioridad para la presentación final (16/17 de diciembre)

| # | Pregunta | Supuesto actual | Afecta a | Respuesta del cliente |
| --- | --- | --- | --- | --- |
| A3-15 | Si no alcanza el tiempo para todo, ¿qué prefiere ver primero: las tareas urgentes abiertas a todo el staff o el contador de tiempo restante? | Sin supuesto: ninguno de los dos entró en el Avance 3. | PRD §4 (Should) | |
