# Guion de la demo · Presentación final

**Fecha:** 14 de diciembre de 2026, 10:00 · **Duración:** 10 a 15 minutos
**Qué se muestra:** la app publicada en https://staff-interact2hack.vercel.app, con Supabase, inicio de sesión real y tiempo real.

## Antes de empezar

- Dos ventanas: una como administrador (`guandinangoapauki+admin@gmail.com`) en la computadora y otra como staff (`+staff@`, Ana Torres) en el celular o en vista de celular (F12 → Ctrl + Shift + M).
- Revisar que las dos sesiones entren. Las contraseñas las tiene Pedro.
- Las tareas de demostración tienen fechas fijas: algunas aparecen vencidas (DT-15). Es esperado.

## 1. Contexto (1 min)

«Las tareas del staff se perdían en el grupo de WhatsApp y no se sabía quién hizo qué. Esta herramienta lo reemplaza: el organizador crea y asigna tareas con checklist, y el staff las ejecuta desde el celular.»

## 2. Organizador: el tablero (2 min)

1. Tablero ordenado por prioridad: vencidas, por vencer, en ejecución, sin asignar, pendientes y completadas.
2. Las completadas dicen quién las completó y quedan como registro.

## 3. Organizador: crear y asignar (3 min)

1. **Nueva tarea** → guardar vacío para mostrar los errores.
2. «Recibir el catering del almuerzo», lugar de la lista (mostrar **Editar lugares**), tres pasos, observación para el staff.
3. Responsables: solo aparece el staff disponible. Asignar a Ana y guardar.

## 4. Staff: ejecutar en el celular (4 min)

1. La tarea nueva aparece en **Mis tareas** de Ana sin recargar (tiempo real).
2. Abrirla: lugar, vencimiento, observación del organizador y checklist.
3. Marcar un paso → en el tablero del organizador pasa a **En ejecución**.
4. Marcar todos, escribir una observación y finalizar con la doble confirmación.
5. Aparece en **Historial** y en el tablero como **Completada**, con su nombre.

## 5. Usuarios y contraseñas (3 min)

1. **Usuarios:** crear uno de prueba (correo `+prueba11` o superior) → mensaje listo para WhatsApp con la contraseña temporal.
2. Al entrar por primera vez, la app obliga a crear una contraseña propia.
3. **¿Olvidaste tu contraseña?** envía un enlace por correo.
4. Eliminar el usuario de prueba: queda desactivado y no puede entrar.

## 6. Cómo se construyó (2 min)

- PRD con reglas R1…R31, DESIGN.md con tokens, backlog con historias DADO / CUANDO / ENTONCES.
- Una spec, una rama y un PR por funcionalidad (specs 01 a 06), con permisos protegidos en la base de datos (RLS) y 66 pruebas de seguridad.
- Pendiente y documentado en `docs/deuda-tecnica.md`: bloqueo «En edición» entre administradores (DT-07), aviso sin conexión, specs retroactivas del prototipo (DT-04) y DT-19.

## 7. Preguntas al cliente (1 min)

Confirmar SG-01 a SG-05 (`docs/cliente/demo-2-dic.md`): credenciales por WhatsApp, qué pasa con las tareas de un usuario eliminado, correo no editable, formato de teléfono y que un administrador no pueda eliminarse a sí mismo.
