# Deuda técnica

Atajos que se tomaron para llegar al prototipo del Avance 3 (2 de diciembre de 2026) y lo que hace falta para saldarlos. Prioridad: **Alta** bloquea la presentación final; **Media** la mejora; **Baja** puede esperar.

| # | Atajo | Riesgo | Cómo se salda | Prioridad |
| --- | --- | --- | --- | --- |
| DT-04 | El prototipo del Avance 3 se construyó directo en `main`, sin specs, ramas `spec/NN-slug` ni pull requests. | No hay trazabilidad de qué se pidió, qué se verificó y quién lo revisó. | Specs retroactivas de lo construido en `docs/specs/` y, desde ahora, una rama y un PR por spec (AGENTS.md §6). | Alta |
| DT-06 | La disponibilidad del staff es solo un rango de horas por día, igual para todo el evento. | No representa a quien solo puede el sábado. | Disponibilidad por día y franja, cuando el cliente responda A3-03. | Media |
| DT-08 | «Eliminar tarea» usa la ventana de confirmación del navegador (`window.confirm`). | No sigue el DESIGN.md y no se ve igual en todos los celulares. | Diálogo propio con los tokens del sistema. | Media |
| DT-09 | `tokens.css` tiene medidas que no están en el DESIGN.md §5 (`--icono`, `--casilla`, `--ancho-movil`, `--alto-nav`…). | El DESIGN.md deja de ser la única fuente de verdad. | Agregarlas al DESIGN.md §5 con su uso. | Media |
| DT-10 | No hay pruebas automáticas; la verificación fue manual con capturas. | Un cambio puede romper una regla sin que nadie lo note. | Pruebas de `src/data/reglas.ts` (funciones puras) con Vitest. | Media |
| DT-14 | Las pruebas automáticas del navegador (scripts de las specs 01 y 02) usaban los datos en memoria; con Supabase, la verificación de la spec 03 se hizo a mano en el navegador de la computadora de Pedro. | Un cambio de interfaz puede romper algo sin que una prueba lo detecte. | Volver a escribir las pruebas contra un proyecto de Supabase de pruebas. | Media |
| DT-15 | Los datos de demostración tienen fechas fijas alrededor del 14 de diciembre: después de ese día, casi todas las tareas aparecen vencidas. | La demo se ve distinta si se revisa días después. | Volver a cargar `supabase/datos-demo.sql` con fechas nuevas, o crear tareas nuevas desde la app. | Baja |
| DT-16 | La protección contra contraseñas filtradas de Supabase Auth está apagada (el asesor de seguridad la marca). | Un usuario podría elegir una contraseña que ya apareció en filtraciones. | Activarla en la configuración de contraseñas de *Authentication* si el plan de Supabase lo permite; mientras tanto, las contraseñas de prueba son largas y generadas al azar. | Baja |
| DT-17 | El staff al que le quitan una tarea no recibe el cambio en tiempo real (los responsables no se publican por privacidad); lo ve al volver a la pestaña, al recuperar la conexión o al recargar. | Durante unos segundos puede ver una tarea que ya no es suya; si intenta marcarla, la base de datos lo rechaza. | Un canal privado por usuario (Realtime Broadcast con autorización) que avise de la reasignación. | Baja |
| DT-19 | Supabase no exige la contraseña actual al cambiarla: el ajuste «Require current password when updating» está apagado porque «Crea tu contraseña» (primer ingreso) no envía la temporal y fallaba (spec 06, segunda verificación). La app sí la pide y la comprueba en «Cambiar contraseña». | Con una sesión robada (un celular prestado, una computadora abierta) se podría cambiar la contraseña llamando a la API directamente, sin saber la actual. | Que el primer ingreso envíe la temporal como `current_password` (recordándola desde «Entrar» o pidiéndola en la pantalla), mostrar un mensaje claro ante `current_password_required` y volver a encender el ajuste. | Media |
| DT-20 | El tablero decide si una marca «En edición» sigue vigente con el reloj de la computadora, no con el de la base de datos (spec 07). | Con el reloj muy desfasado, el tablero puede no mostrar la marca o mostrarla de más; el formulario y la base de datos no se equivocan. | Que la base de datos entregue la hora junto a las marcas y el tablero corrija el desfase. | Baja |
| DT-21 | Al eliminar un usuario, la función del servidor le quita sus tareas aunque otro administrador tenga una de ellas «En edición» (spec 07). | El administrador que edita ve un responsable menos al guardar. | Que `desactivar_usuario` revise las marcas, o avisar en el formulario cuando cambian los responsables. | Baja |

## Saldadas

| # | Atajo | Cómo se saldó |
| --- | --- | --- |
| DT-01 | Los datos vivían en memoria y se perdían al recargar. | Spec 03: base de datos en Supabase (`supabase/migrations/`). |
| DT-02 | No había inicio de sesión. | Spec 03: Supabase Auth con correo y contraseña; sin registro público (R1). |
| DT-03 | Los permisos solo se controlaban en la interfaz. | Spec 03: RLS en todas las tablas y funciones que validan las reglas; 23 pruebas en `supabase/pruebas-rls.sql`. |
| DT-05 | Faltaba la gestión de usuarios que pidió el cliente (C-01). | Spec 04: lista, crear, editar y eliminar usuarios desde la app, con la función de servidor `usuarios`. |
| DT-11 | No había recuperación ni cambio de contraseña. | Spec 06: «¿Olvidaste tu contraseña?» por correo (Gmail como SMTP) y «Cambiar contraseña» con la actual. |
| DT-12 | La app no estaba publicada. | Despliegue en Vercel con las variables de Supabase: <https://staff-interact2hack.vercel.app>. |
| DT-18 | La contraseña temporal quedaba en el historial del navegador por el enlace de WhatsApp y seguía vigente. | Spec 06: la temporal se cambia obligatoriamente al primer ingreso; hasta entonces la base de datos no deja ver datos, y la marca solo se quita si la contraseña cambió. Los usuarios anteriores a la spec eran de prueba. |
| DT-07 | No estaba el bloqueo «En edición» entre administradores (R17). | Spec 07: marca de edición en la base de datos que caduca a los 90 segundos si no se renueva; la base de datos rechaza los cambios de otro administrador. Queda saldada cuando la migración `20261214000008_bloqueo_edicion.sql` esté aplicada en Supabase y el PR unido. |
| DT-22 | El flujo de trabajo (spec, rama, revisión adversarial con otro agente, PR) se seguía pidiéndolo en cada sesión: las skills, el agente revisor y los hooks no estaban guardados en `.claude/`. | Se guardaron como archivos el 14 de diciembre, al final del proyecto (AGENTS.md §10). Las specs 01 a 07 y sus PRs muestran que el flujo se siguió antes, pero a mano. |
| DT-13 | La unicidad de los lugares solo se validaba en la interfaz. | Spec 03: índice único sobre el nombre normalizado (sin mayúsculas, tildes ni espacios de más). |
