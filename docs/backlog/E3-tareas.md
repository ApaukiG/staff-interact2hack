# E3 · Gestión de tareas (Must)

## HU-07 · Crear y asignar una tarea

**Como** administrador, **quiero** crear una tarea con checklist, lugar y vencimiento y asignarla, **para** que el staff sepa qué hacer, dónde y para cuándo.

Reglas: R4, R5, R15 · Estado: Prototipo

- **DADO** el formulario con título, vencimiento futuro, lugar y al menos un paso, **CUANDO** guarda sin responsables, **ENTONCES** la tarea queda «No asignada».
- **DADO** el mismo formulario con uno o más responsables, **CUANDO** guarda, **ENTONCES** la tarea queda «Pendiente» y aparece en «Mis tareas» de cada responsable.
- **DADO** un vencimiento, **CUANDO** el administrador elige responsables, **ENTONCES** solo ve al staff disponible a esa hora.
- **DADO** un campo obligatorio vacío o un vencimiento pasado, **CUANDO** intenta guardar, **ENTONCES** ve el error debajo del campo y no se guarda.

## HU-08 · Editar o reasignar una tarea

**Como** administrador, **quiero** editar una tarea o reasignarla cuando vence, **para** corregir errores y no perder tareas.

Reglas: R7, R16, R25 · Estado: Prototipo

- **DADO** una tarea pendiente o no asignada, **CUANDO** el administrador la edita y guarda, **ENTONCES** los cambios se ven en el tablero y en el celular de los responsables.
- **DADO** una tarea vencida, **CUANDO** el administrador cambia su vencimiento o sus responsables, **ENTONCES** sale de «Vencidas».
- **DADO** una tarea en ejecución o completada, **CUANDO** el administrador intenta editarla, **ENTONCES** no puede (aprobado por el cliente el 2 de diciembre).

## HU-09 · Eliminar una tarea

**Como** administrador, **quiero** eliminar una tarea creada por error, **para** que no ocupe el tablero.

Reglas: R7, R16, R21 · Estado: Prototipo

- **DADO** una tarea pendiente, no asignada o vencida, **CUANDO** la elimina y confirma, **ENTONCES** deja de verse en el tablero y en el celular, pero queda en el registro.
- **DADO** una tarea en ejecución o completada, **CUANDO** intenta eliminarla, **ENTONCES** no hay opción de eliminar.

## HU-10 · Observaciones del administrador al crear o editar la tarea

**Como** administrador, **quiero** escribir observaciones al crear o editar una tarea, **para** darle al staff indicaciones que no son pasos del checklist.

Reglas: R30, C-02 · Estado: En spec · Spec: [01-observaciones-admin](../specs/01-observaciones-admin.md)

- **DADO** el formulario de tarea, **CUANDO** el administrador escribe observaciones y guarda, **ENTONCES** se guardan con la tarea.
- **DADO** una tarea con observaciones del administrador, **CUANDO** el staff la abre en su celular, **ENTONCES** las ve antes del checklist.
- **DADO** el formulario sin observaciones, **CUANDO** guarda, **ENTONCES** la tarea se guarda igual: el campo es opcional (R30).

## HU-11 · Gestionar los lugares

**Como** administrador, **quiero** agregar y editar lugares, no solo elegirlos de la lista, **para** usar los espacios reales del evento.

Reglas: PRD §4 («lista de lugares precargada y editable»), P-26, C-03 · Estado: Pendiente

- **DADO** la lista precargada de P-26, **CUANDO** el administrador agrega un lugar nuevo, **ENTONCES** aparece en el campo «Lugar» del formulario de tareas.
- **DADO** un lugar existente, **CUANDO** el administrador cambia su nombre, **ENTONCES** el cambio se ve en todas las tareas de ese lugar.
- **DADO** un nombre de lugar que ya existe, **CUANDO** intenta guardarlo, **ENTONCES** ve «Ese lugar ya existe».
