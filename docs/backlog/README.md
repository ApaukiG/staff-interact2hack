# Backlog

Historias de usuario por épica del PRD (`docs/prd/PRD.md` §7). Cada historia cita las reglas que cubre y tiene criterios DADO / CUANDO / ENTONCES. Una spec en `docs/specs/` toma una o varias historias.

**Estados:** `Pendiente` (sin construir) · `Prototipo` (construida en el Avance 3 sin spec propia) · `Prototipo, con datos reales` (la misma funcionalidad, ya guardada en Supabase por la spec 03) · `En spec` (tiene spec y rama) · `Hecho` (mergeado, verificado y con datos reales).

| Épica | Archivo | Prioridad |
| --- | --- | --- |
| E1 · Acceso y cuentas | [E1-acceso.md](E1-acceso.md) | Must |
| E2 · Administración de usuarios | [E2-usuarios.md](E2-usuarios.md) | Must |
| E3 · Gestión de tareas | [E3-tareas.md](E3-tareas.md) | Must |
| E4 · Ejecución en el celular | [E4-ejecucion.md](E4-ejecucion.md) | Must |
| E5 · Tablero del administrador | [E5-tablero.md](E5-tablero.md) | Must |
| E6 · Historial y registro | [E6-historial.md](E6-historial.md) | Should |

## Resumen

| Historia | Título | Épica | Estado | Spec |
| --- | --- | --- | --- | --- |
| HU-01 | Iniciar sesión | E1 | Hecho | [03](../specs/03-supabase.md) |
| HU-02 | Recuperar la contraseña | E1 | Hecho | [06](../specs/06-contrasenas.md) |
| HU-03 | Cambiar la contraseña | E1 | Hecho | [06](../specs/06-contrasenas.md) |
| HU-04 | Ver y crear usuarios | E2 | Hecho | [04](../specs/04-usuarios.md) |
| HU-05 | Editar un usuario | E2 | Hecho | [04](../specs/04-usuarios.md) |
| HU-06 | Eliminar un usuario | E2 | Hecho | [04](../specs/04-usuarios.md) |
| HU-07 | Crear y asignar una tarea | E3 | Prototipo, con datos reales | [03](../specs/03-supabase.md) |
| HU-08 | Editar o reasignar una tarea | E3 | Prototipo, con datos reales | [03](../specs/03-supabase.md) |
| HU-09 | Eliminar una tarea | E3 | Prototipo, con datos reales | [03](../specs/03-supabase.md) |
| HU-10 | Observaciones del administrador al crear o editar la tarea | E3 | Hecho | [01](../specs/01-observaciones-admin.md) |
| HU-11 | Gestionar los lugares | E3 | Hecho | [02](../specs/02-lugares.md) |
| HU-12 | Ver mis tareas | E4 | Prototipo, con datos reales | [03](../specs/03-supabase.md) |
| HU-13 | Ejecutar el checklist | E4 | Prototipo, con datos reales | [03](../specs/03-supabase.md) |
| HU-14 | Finalizar la tarea | E4 | Prototipo, con datos reales | [03](../specs/03-supabase.md) |
| HU-15 | Completar una tarea urgente | E4 | Prototipo, con datos reales | [03](../specs/03-supabase.md) |
| HU-16 | Ver el tablero por prioridad | E5 | Prototipo, con datos reales | [03](../specs/03-supabase.md) |
| HU-17 | Bloqueo «En edición» entre administradores | E5 | En spec | [07](../specs/07-bloqueo-edicion.md) |
| HU-18 | Ver mi historial | E6 | Prototipo, con datos reales | [03](../specs/03-supabase.md) |
