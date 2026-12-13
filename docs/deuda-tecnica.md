# Deuda técnica

Atajos que se tomaron para llegar al prototipo del Avance 3 (2 de diciembre de 2026) y lo que hace falta para saldarlos. Prioridad: **Alta** bloquea la presentación final; **Media** la mejora; **Baja** puede esperar.

| # | Atajo | Riesgo | Cómo se salda | Prioridad |
| --- | --- | --- | --- | --- |
| DT-01 | Los datos viven en memoria (`src/data/demo.ts`) y se pierden al recargar. | El cliente no puede usarlo en el evento; dos dispositivos no comparten datos. | Base de datos en Supabase con tablas de usuarios, lugares, tareas y pasos. | Alta |
| DT-02 | No hay inicio de sesión: en la pantalla de entrada se elige con quién entrar. | Cualquiera entra como administrador. | Supabase Auth con correo y contraseña (E1, R1–R3). | Alta |
| DT-03 | Los permisos se controlan solo en la interfaz (por ejemplo, la tarea en ejecución que no se puede editar, R7). | Con acceso a la API se saltan todas las reglas. | Políticas RLS en Supabase para cada tabla y perfil. | Alta |
| DT-04 | El prototipo del Avance 3 se construyó directo en `main`, sin specs, ramas `spec/NN-slug` ni pull requests. | No hay trazabilidad de qué se pidió, qué se verificó y quién lo revisó. | Specs retroactivas de lo construido en `docs/specs/` y, desde ahora, una rama y un PR por spec (AGENTS.md §6). | Alta |
| DT-05 | Falta la gestión de usuarios que pidió el cliente el 2 de diciembre (C-01). C-02 se resolvió en la spec 01 y C-03 en la spec 02. | El cliente no ve su pedido en la presentación final. | Spec de gestión de usuarios (HU-04 a HU-06). | Alta |
| DT-06 | La disponibilidad del staff es solo un rango de horas por día, igual para todo el evento. | No representa a quien solo puede el sábado. | Disponibilidad por día y franja, cuando el cliente responda A3-03. | Media |
| DT-07 | No está el bloqueo «En edición» entre administradores (R17). | Dos administradores pueden pisar la misma tarea. | Marca de edición en la base de datos con caducidad. | Media |
| DT-08 | «Eliminar tarea» usa la ventana de confirmación del navegador (`window.confirm`). | No sigue el DESIGN.md y no se ve igual en todos los celulares. | Diálogo propio con los tokens del sistema. | Media |
| DT-09 | `tokens.css` tiene medidas que no están en el DESIGN.md §5 (`--icono`, `--casilla`, `--ancho-movil`, `--alto-nav`…). | El DESIGN.md deja de ser la única fuente de verdad. | Agregarlas al DESIGN.md §5 con su uso. | Media |
| DT-10 | No hay pruebas automáticas; la verificación fue manual con capturas. | Un cambio puede romper una regla sin que nadie lo note. | Pruebas de `src/data/reglas.ts` (funciones puras) con Vitest. | Media |
| DT-11 | No hay recuperación ni cambio de contraseña (el botón está deshabilitado). | El staff que olvida su contraseña queda fuera. | Flujo de Supabase Auth por correo (E1). | Media |
| DT-12 | La app no está publicada. | El cliente solo la ve en la computadora de Pedro. | Despliegue en Vercel con las variables de Supabase. | Baja |
| DT-13 | La unicidad de los nombres de lugar solo se valida en la interfaz (R31). | Con la base de datos, dos administradores podrían crear el mismo lugar a la vez. | Restricción única sobre el nombre normalizado en Supabase. | Media |
