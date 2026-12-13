# E2 · Administración de usuarios (Must)

Pedido del cliente el 2 de diciembre: C-01.

## HU-04 · Ver y crear usuarios

**Como** administrador, **quiero** ver la lista de usuarios y crear nuevos, **para** armar el staff del evento.

Reglas: R1, R2, C-01 · Estado: En spec ([04](../specs/04-usuarios.md))

- **DADO** un administrador, **CUANDO** abre «Usuarios», **ENTONCES** ve a todos los usuarios activos con nombre, correo, teléfono, perfil y disponibilidad.
- **DADO** el formulario de usuario lleno con datos válidos, **CUANDO** guarda, **ENTONCES** el usuario aparece en la lista y el administrador tiene un mensaje listo con sus credenciales para enviarlo por WhatsApp (P-18, spec 05); el envío por correo queda para la spec 06.
- **DADO** un correo que ya existe, **CUANDO** intenta guardar, **ENTONCES** ve «Ya existe un usuario con ese correo» y no se crea otro.
- **DADO** un campo obligatorio vacío, **CUANDO** intenta guardar, **ENTONCES** ve el error debajo de ese campo.

## HU-05 · Editar un usuario

**Como** administrador, **quiero** editar los datos y la disponibilidad de un usuario, **para** mantenerlos al día durante el evento.

Reglas: R2, R15, C-01 · Estado: En spec ([04](../specs/04-usuarios.md))

- **DADO** un usuario de la lista, **CUANDO** el administrador cambia su disponibilidad y guarda, **ENTONCES** el cambio se ve en la lista y cuenta para las próximas asignaciones.
- **DADO** un usuario con tareas asignadas, **CUANDO** se edita su disponibilidad, **ENTONCES** sus tareas ya asignadas no cambian.

## HU-06 · Eliminar un usuario

**Como** administrador, **quiero** eliminar a un usuario que ya no participa, **para** que no aparezca al asignar tareas.

Reglas: R23, C-01 · Estado: En spec ([04](../specs/04-usuarios.md))

- **DADO** un usuario, **CUANDO** el administrador lo elimina y confirma, **ENTONCES** deja de aparecer en la lista y al asignar tareas, y no puede iniciar sesión.
- **DADO** un usuario eliminado que completó tareas, **CUANDO** se ve una de esas tareas, **ENTONCES** sigue apareciendo su nombre.
- **DADO** el administrador que tiene la sesión abierta, **CUANDO** intenta eliminarse a sí mismo, **ENTONCES** el sistema no lo permite. `[SUPUESTO A3-06]`
