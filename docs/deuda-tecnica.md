# Deuda técnica

Atajos que se tomaron para llegar al prototipo del Avance 3 (2 de diciembre de 2026) y lo que hace falta para saldarlos. Prioridad: **Alta** bloquea la presentación final; **Media** la mejora; **Baja** puede esperar.

| # | Atajo | Riesgo | Cómo se salda | Prioridad |
| --- | --- | --- | --- | --- |
| DT-04 | El prototipo del Avance 3 se construyó directo en `main`, sin specs, ramas `spec/NN-slug` ni pull requests. | No hay trazabilidad de qué se pidió, qué se verificó y quién lo revisó. | Specs retroactivas de lo construido en `docs/specs/` y, desde ahora, una rama y un PR por spec (AGENTS.md §6). | Alta |
| DT-06 | La disponibilidad del staff es solo un rango de horas por día, igual para todo el evento. | No representa a quien solo puede el sábado. | Disponibilidad por día y franja, cuando el cliente responda A3-03. | Media |
| DT-07 | No está el bloqueo «En edición» entre administradores (R17). | Dos administradores pueden pisar la misma tarea. | Marca de edición en la base de datos con caducidad. | Media |
| DT-08 | «Eliminar tarea» usa la ventana de confirmación del navegador (`window.confirm`). | No sigue el DESIGN.md y no se ve igual en todos los celulares. | Diálogo propio con los tokens del sistema. | Media |
| DT-09 | `tokens.css` tiene medidas que no están en el DESIGN.md §5 (`--icono`, `--casilla`, `--ancho-movil`, `--alto-nav`…). | El DESIGN.md deja de ser la única fuente de verdad. | Agregarlas al DESIGN.md §5 con su uso. | Media |
| DT-10 | No hay pruebas automáticas; la verificación fue manual con capturas. | Un cambio puede romper una regla sin que nadie lo note. | Pruebas de `src/data/reglas.ts` (funciones puras) con Vitest. | Media |
| DT-11 | No hay recuperación ni cambio de contraseña (el botón está deshabilitado). | El staff que olvida su contraseña queda fuera. | Flujo de Supabase Auth por correo (E1). | Media |
| DT-14 | Las pruebas automáticas del navegador (scripts de las specs 01 y 02) usaban los datos en memoria; con Supabase, la verificación de la spec 03 se hizo a mano en el navegador de la computadora de Pedro. | Un cambio de interfaz puede romper algo sin que una prueba lo detecte. | Volver a escribir las pruebas contra un proyecto de Supabase de pruebas. | Media |
| DT-15 | Los datos de demostración tienen fechas fijas alrededor del 14 de diciembre: después de ese día, casi todas las tareas aparecen vencidas. | La demo se ve distinta si se revisa días después. | Volver a cargar `supabase/datos-demo.sql` con fechas nuevas, o crear tareas nuevas desde la app. | Baja |
| DT-16 | La protección contra contraseñas filtradas de Supabase Auth está apagada (el asesor de seguridad la marca). | Un usuario podría elegir una contraseña que ya apareció en filtraciones. | Activarla en la configuración de contraseñas de *Authentication* si el plan de Supabase lo permite; mientras tanto, las contraseñas de prueba son largas y generadas al azar. | Baja |
| DT-18 | El enlace «Abrir en WhatsApp» lleva el mensaje con la contraseña temporal en la dirección (spec 05, S-05-6), y no hay forma de cambiarla desde la app (DT-11). | En una computadora compartida, la contraseña queda en el historial del navegador y sigue vigente. | Cambio de contraseña del propio usuario y que se pida al primer ingreso (spec 06); si hace falta antes, abrir WhatsApp sin la contraseña y copiarla aparte. | Media |
| DT-17 | El staff al que le quitan una tarea no recibe el cambio en tiempo real (los responsables no se publican por privacidad); lo ve al volver a la pestaña, al recuperar la conexión o al recargar. | Durante unos segundos puede ver una tarea que ya no es suya; si intenta marcarla, la base de datos lo rechaza. | Un canal privado por usuario (Realtime Broadcast con autorización) que avise de la reasignación. | Baja |

## Saldadas

| # | Atajo | Cómo se saldó |
| --- | --- | --- |
| DT-01 | Los datos vivían en memoria y se perdían al recargar. | Spec 03: base de datos en Supabase (`supabase/migrations/`). |
| DT-02 | No había inicio de sesión. | Spec 03: Supabase Auth con correo y contraseña; sin registro público (R1). |
| DT-03 | Los permisos solo se controlaban en la interfaz. | Spec 03: RLS en todas las tablas y funciones que validan las reglas; 23 pruebas en `supabase/pruebas-rls.sql`. |
| DT-05 | Faltaba la gestión de usuarios que pidió el cliente (C-01). | Spec 04: lista, crear, editar y eliminar usuarios desde la app, con la función de servidor `usuarios`. |
| DT-12 | La app no estaba publicada. | Despliegue en Vercel con las variables de Supabase: <https://staff-interact2hack.vercel.app>. |
| DT-13 | La unicidad de los lugares solo se validaba en la interfaz. | Spec 03: índice único sobre el nombre normalizado (sin mayúsculas, tildes ni espacios de más). |
