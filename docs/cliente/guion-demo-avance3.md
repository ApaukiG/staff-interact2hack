# Guion de la demo · Avance 3

**Fecha:** 2 de diciembre de 2026 · **Duración:** 10 a 15 minutos
**Qué se muestra:** prototipo navegable con datos de prueba (sin base de datos ni inicio de sesión real).

## Antes de empezar

- Recargar la página (F5) para que los datos de prueba vuelvan al inicio.
- Tener dos pestañas abiertas: una en `#/admin` (computadora) y otra en `#/` con la vista de celular (F12 → Ctrl + Shift + M), o la app abierta en el celular.
- Tener a mano `docs/cliente/avance3-preguntas.md` para anotar las respuestas.

## 1. Contexto (1 min)

«El problema era que las tareas se pierden en el grupo de WhatsApp y no se sabe quién hizo qué. Esta herramienta lo reemplaza: el organizador crea y asigna tareas, y el staff las ejecuta desde el celular con un checklist.»

## 2. El organizador ve el estado de todo (3 min) · entrar como Andrés Parra

1. **Tablero:** las tareas están agrupadas por prioridad: vencidas, por vencer, en ejecución, sin asignar, pendientes y completadas.
2. **Resumen de arriba:** el recuadro de vencidas se pinta de coral si hay alguna. Al hacer clic en un recuadro baja a su grupo.
3. **Aviso de arriba:** una tarea vence en menos de 1 hora.
4. Mostrar que una tarea **completada** dice quién la completó y no se puede editar ni borrar: queda como registro.

## 3. Crear y asignar una tarea (3 min)

1. **Nueva tarea** → intentar guardar vacío: se ven los errores debajo de cada campo.
2. Llenar: «Recibir el catering del almuerzo», lugar de la lista, dos o tres pasos del checklist.
3. **Responsables:** solo aparece el staff disponible a la hora de vencimiento. Marcar a Apauki.
4. Guardar → la tarea aparece en el tablero como **Pendiente**.

## 4. El staff ejecuta la tarea en el celular (4 min) · Salir → entrar como Apauki

1. **Mis tareas:** la tarjeta morada es lo que toca ahora; debajo, el resto ordenado por hora.
2. Abrir la tarea nueva: contador, lugar, compañeros con botón para llamar.
3. Marcar el primer paso → pasa a **En ejecución** y desaparece la navegación: no se puede salir hasta terminar.
4. «Desliza para finalizar» está deshabilitado hasta marcar todos los pasos.
5. Marcar todo, escribir una observación y deslizar → tarea finalizada.
6. **Historial:** la tarea aparece ahí.

## 5. Cerrar el ciclo (1 min) · Salir → entrar como Andrés

- En el tablero, la tarea está en **Completadas** con el nombre de quien la hizo.

## 6. Preguntas al cliente (resto del tiempo)

Seguir `docs/cliente/avance3-preguntas.md`, empezando por:

1. **A3-01:** ¿cómo sabremos que la app funcionó? Propuesta: 90 % de las tareas asignadas y cerradas en la app.
2. **A3-03:** ¿la disponibilidad se compara con la hora de vencimiento o hace falta una hora de inicio?
3. **A3-04 y A3-05:** ¿dónde van las pendientes en el tablero y en qué orden dentro de cada grupo?
4. **A3-12 a A3-14:** validar los colores ámbar y coral, el borde de los controles y la tarjeta destacada del celular.

## Qué decir de lo que falta (si pregunta)

- Inicio de sesión real, recuperación de contraseña y base de datos (Supabase): siguiente paso, para la presentación final del 16/17 de diciembre.
- Gestión de usuarios y lugares, bloqueo «En edición» entre administradores, tareas urgentes completas: también para la presentación final.
- Los datos vuelven al inicio al recargar porque todavía no hay base de datos.
