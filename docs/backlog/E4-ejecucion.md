# E4 · Ejecución de tareas en el celular (Must)

## HU-12 · Ver mis tareas

**Como** miembro del staff, **quiero** ver mis tareas ordenadas por hora con la que toca ahora destacada, **para** saber qué hacer sin preguntar.

Reglas: R12, R14, R26 · Estado: Prototipo

- **DADO** un miembro del staff con tareas asignadas, **CUANDO** abre «Mis tareas», **ENTONCES** ve solo las suyas y las urgentes, y la tarjeta destacada es la que está en ejecución o, si no hay, la que vence primero.
- **DADO** una tarea a la que le falta menos de 1 hora, **CUANDO** está en cualquier pantalla, **ENTONCES** ve un aviso arriba con su nombre y hora.
- **DADO** que no tiene tareas, **CUANDO** abre «Mis tareas», **ENTONCES** ve un mensaje que lo explica.

## HU-13 · Ejecutar el checklist

**Como** miembro del staff, **quiero** marcar los pasos de la tarea, **para** que el organizador vea mi avance.

Reglas: R6, R19 · Estado: Prototipo

- **DADO** una tarea pendiente, **CUANDO** la abre y no marca nada, **ENTONCES** sigue «Pendiente».
- **DADO** una tarea pendiente, **CUANDO** marca el primer paso, **ENTONCES** pasa a «En ejecución».
- **DADO** una tarea en ejecución, **CUANDO** desmarca todos los pasos, **ENTONCES** sigue «En ejecución»: el estado no vuelve atrás.
- **DADO** una tarea en ejecución, **CUANDO** intenta volver a su lista, **ENTONCES** no hay navegación hasta terminarla.

## HU-14 · Finalizar la tarea

**Como** miembro del staff, **quiero** finalizar la tarea con una confirmación clara y dejar observaciones, **para** cerrar mi trabajo sin errores.

Reglas: R8, R9, R10, R22, R24 · Estado: Prototipo

- **DADO** pasos sin marcar, **CUANDO** ve el control de finalizar, **ENTONCES** está deshabilitado y dice cuántos pasos faltan.
- **DADO** todos los pasos marcados, **CUANDO** desliza hasta el final, **ENTONCES** la tarea queda completada con su nombre y sus observaciones, si las escribió.
- **DADO** una tarea con varios responsables, **CUANDO** uno la finaliza, **ENTONCES** queda completada para todos.

## HU-15 · Completar una tarea urgente

**Como** miembro del staff, **quiero** ver y completar las tareas urgentes aunque no esté asignado, **para** ayudar cuando algo se complica.

Reglas: R18, R28 · Estado: Prototipo

- **DADO** una tarea urgente, **CUANDO** cualquier miembro del staff abre «Mis tareas», **ENTONCES** la ve con la marca «Urgente».
- **DADO** una tarea urgente, **CUANDO** el primero la finaliza, **ENTONCES** se cierra para todos.
