# E1 · Acceso y cuentas (Must)

## HU-01 · Iniciar sesión

**Como** miembro del staff o administrador, **quiero** entrar con mi correo de la universidad y mi contraseña, **para** ver solo lo que me corresponde.

Reglas: R1, R2, R3 · Estado: En spec · Spec: [03-supabase](../specs/03-supabase.md)

- **DADO** un usuario creado por el administrador, **CUANDO** escribe su correo y su contraseña correctos, **ENTONCES** entra al tablero si es administrador o a «Mis tareas» si es staff.
- **DADO** un correo o una contraseña incorrectos, **CUANDO** intenta entrar, **ENTONCES** ve «Correo o contraseña incorrectos» y sigue en la pantalla de inicio.
- **DADO** que no existe registro público, **CUANDO** alguien abre la app, **ENTONCES** no hay opción para crear una cuenta.
- **DADO** un usuario desactivado, **CUANDO** intenta entrar, **ENTONCES** no puede hacerlo.

## HU-02 · Recuperar la contraseña

**Como** usuario que olvidó su contraseña, **quiero** recibir un enlace por correo, **para** volver a entrar sin pedirle ayuda al organizador.

Reglas: E1 · Estado: En spec ([06](../specs/06-contrasenas.md))

- **DADO** un correo registrado, **CUANDO** pide recuperar la contraseña, **ENTONCES** recibe un correo con un enlace para crear una nueva.
- **DADO** cualquier correo, **CUANDO** pide recuperar la contraseña, **ENTONCES** ve el mismo mensaje de confirmación, exista o no la cuenta.

## HU-03 · Cambiar la contraseña

**Como** usuario, **quiero** cambiar mi contraseña desde mi cuenta, **para** reemplazar la que me enviaron por correo.

Reglas: E1, P-37 · Estado: En spec ([06](../specs/06-contrasenas.md))

- **DADO** un usuario con sesión iniciada, **CUANDO** escribe una contraseña nueva válida dos veces y guarda, **ENTONCES** la contraseña cambia y ve un aviso de éxito.
- **DADO** que las dos contraseñas no coinciden, **CUANDO** guarda, **ENTONCES** ve el error debajo del campo y no cambia nada.
