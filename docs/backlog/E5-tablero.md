# E5 · Tablero del administrador (Must)

## HU-16 · Ver el tablero por prioridad

**Como** administrador, **quiero** ver todas las tareas agrupadas por prioridad con un resumen arriba, **para** saber en segundos qué necesita atención.

Reglas: R11, R12, R13, R26, R27 · Estado: Prototipo

- **DADO** tareas en distintos estados, **CUANDO** abre el tablero, **ENTONCES** las ve agrupadas en este orden: vencidas, por vencer, en ejecución, sin asignar, pendientes y completadas, y en cada grupo la que vence primero va arriba.
- **DADO** al menos una tarea vencida, **CUANDO** ve el resumen, **ENTONCES** el recuadro de vencidas está resaltado.
- **DADO** un recuadro del resumen, **CUANDO** hace clic, **ENTONCES** la página baja hasta ese grupo.
- **DADO** una tarea completada, **CUANDO** la ve en el tablero, **ENTONCES** muestra quién la completó.

## HU-17 · Bloqueo «En edición» entre administradores

**Como** administrador, **quiero** saber si otro administrador está editando una tarea, **para** no pisar sus cambios.

Reglas: R17 · Estado: En spec ([07](../specs/07-bloqueo-edicion.md))

- **DADO** una tarea que otro administrador está editando, **CUANDO** la veo en el tablero, **ENTONCES** muestra «En edición por …» y su botón «Editar» está deshabilitado.
- **DADO** que el otro administrador guarda o cancela, **CUANDO** se actualiza el tablero, **ENTONCES** la tarea vuelve a poder editarse.
