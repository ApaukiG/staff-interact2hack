# AGENTS.md · Staff Interact2Hack

Instrucciones para cualquier agente que trabaje en este repositorio. Léelas completas antes de empezar una tarea.

## 1. El proyecto

Herramienta web para organizar al staff durante el Interact2Hack (USFQ). Reemplaza al grupo de WhatsApp donde las tareas se pierden:

- **Administrador** (organizador, en computadora): crea tareas con checklist, lugar y vencimiento, las asigna a estudiantes del staff y ve el cumplimiento en un tablero.
- **Staff** (estudiante, en el celular): ve sus tareas, marca los pasos del checklist y finaliza con doble confirmación.

**Cliente:** Andrés Parra (docente de Desarrollo Web 2), que también será el administrador.
**Responsable:** Pedro Apauki Guandinango Vinueza (trabaja solo).

## 2. Fuentes de verdad

Nada se construye fuera de estas fuentes. Si algo no está en ellas, **no lo inventes**: anótalo como pendiente en la spec y pregunta.

| Archivo | Qué decide |
| --- | --- |
| `docs/prd/PRD.md` | Qué se construye: alcance MoSCoW, reglas R1…R29, épicas E1…E6, supuestos y puntos abiertos |
| `DESIGN.md` | Cómo se ve: tokens, componentes, estados y verificaciones D-01…D-16 |
| `docs/cliente/` | Lo que dijo el cliente: `preguntas.md` (P-xx), `demo-2-dic.md` (C-xx) |
| `docs/specs/NN-slug.md` | Qué hace una funcionalidad concreta y cómo se verifica |

Cuando el PRD y lo que dijo el cliente en una presentación posterior no coinciden, manda lo más reciente del cliente, y el PRD se actualiza en el mismo pull request.

## 3. Stack

- **React 19 + TypeScript + Vite.** Sin librerías de UI ni de enrutamiento.
- **Estilos:** CSS plano con variables. `src/styles/tokens.css` (tokens del DESIGN.md §5), `base.css` y `componentes.css`.
- **Fuentes locales** en `public/fonts/` (Big Shoulders Display y Sora). Nunca desde Google Fonts.
- **Enrutador propio** con el hash de la URL (`src/state/ruta.ts`): `#/`, `#/tareas`, `#/tarea/:id`, `#/admin`…
- **Datos:** Supabase. Cliente en `src/lib/supabase.ts` (solo la clave pública, desde `.env.local`); estado, sesión y tiempo real en `src/state/Tareas.tsx`.
- **Base de datos:** migraciones en `supabase/migrations/` (se aplican en orden y nunca se editan una vez aplicadas: los cambios van en una migración nueva). Las reglas del PRD que protegen datos viven ahí: RLS, triggers y las funciones `marcar_paso()`, `finalizar_tarea()` y `guardar_tarea()`. Las funciones de apoyo van en el esquema `privado`, que la API no expone.
- **Pruebas de seguridad:** `supabase/pruebas-rls.sql` (se ejecuta dentro de una transacción que se deshace). Toda regla nueva de permisos suma su prueba ahí.

## 4. Estructura

```
src/
├── components/   piezas reutilizables del DESIGN.md §7 (Insignia, Tarjeta, Checklist…)
├── pantallas/    una pantalla por archivo; *Marco.tsx = layout de celular o escritorio
├── data/         tipos.ts y reglas.ts (reglas del PRD como funciones puras)
├── lib/          cliente de Supabase
├── state/        estado global, sesión y tiempo real (Tareas.tsx, contexto.ts) y enrutador (ruta.ts)
└── styles/       tokens.css, base.css, componentes.css
supabase/
├── migrations/   esquema, RLS y funciones
├── datos-demo.sql
└── pruebas-rls.sql
docs/
├── prd/          PRD y su revisión
├── backlog/      historias por épica, con DADO / CUANDO / ENTONCES
├── specs/        NN-slug.md + NN-slug/wireframes/ + NN-slug/capturas/
├── cliente/      preguntas y notas de cada presentación
├── diseno/       brief, direcciones, críticas y brand board
└── deuda-tecnica.md
```

## 5. Reglas

1. **Lee `DESIGN.md` antes de cualquier tarea visual.** Usa solo sus tokens: ningún color, fuente o tamaño literal fuera de `tokens.css` (D-01, D-02).
2. **Cada regla del PRD que implementes se cita en el código** con un comentario corto: `// R11`. Las reglas de negocio van en `src/data/reglas.ts`, no dentro de los componentes.
3. **Nunca muestres códigos internos al usuario** (R19, P-04, C-02…). Van en comentarios, specs y commits, no en textos de pantalla.
4. **Textos en español de Ecuador**, en el tono del DESIGN.md. Datos de ejemplo realistas del Interact2Hack: lugares de P-26, nombres reales de tareas. Nada de «Lorem ipsum» ni «Tarea 1».
5. **Accesibilidad:** áreas táctiles de al menos `--alto-tactil`, foco visible, estados con texto y no solo color, botones deshabilitados con `aria-disabled` y su motivo en texto.
6. **Seguridad:** `.env.local` nunca se sube. En el frontend solo va la clave pública (anon) de Supabase, nunca la `service_role`. Quién puede ver y modificar qué se define con RLS en la base de datos, no solo en la interfaz.
7. **Una cosa a la vez.** Si una tarea pide algo fuera de su spec, se anota en «Pendientes» y no se hace.

## 6. Flujo de trabajo

1. Tomar la siguiente historia del backlog y escribir su spec en `docs/specs/NN-slug.md` (plantilla en `docs/specs/README.md`).
2. Crear la rama `spec/NN-slug` desde `main`.
3. Implementar solo lo que dice la spec, con un commit por paso.
4. Verificar: `npm run build` sin errores, `npm run lint` sin errores, el asesor de seguridad de Supabase sin alertas nuevas, `supabase/pruebas-rls.sql` correcto si la spec toca permisos, y capturas de cada pantalla comparadas con sus wireframes en `docs/specs/NN-slug/capturas/`.
5. Revisión adversarial: un agente distinto revisa el diff contra la spec, el PRD y el DESIGN.md, y sus hallazgos se resuelven o se anotan.
6. Abrir el pull request. **Pedro revisa y hace el merge**; el agente nunca mergea a `main`.

## 7. Commits

Formato `tipo(alcance): descripción en español`, en minúsculas y en presente.

- Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `chore`, `test`.
- Alcances habituales: `admin`, `staff`, `prd`, `diseño`, `cliente`, `spec-NN`, `harness`.
- Ejemplo: `feat(spec-03): caja de observaciones al crear la tarea`.

## 8. Comandos

```bash
npm install      # dependencias
npm run dev      # servidor local en http://localhost:5173
npm run build    # verificación de tipos + build de producción
npm run lint     # oxlint
```

## 9. Permisos de los agentes

`.claude/settings.json` lleva a la práctica las reglas de §5.6 y §6.6 para Claude Code:

- **Permitido sin preguntar:** `npm run build`, `npm run lint`, `npm run dev`, `git status`, `git diff` y `git log`.
- **Pregunta antes:** `git push` y `npm install`.
- **Prohibido:** leer o editar `.env` y `.env.local`; hacer push a `main` o con `--force`; `git merge` y `gh pr merge` (el merge lo hace Pedro).

Los ajustes personales van en `.claude/settings.local.json`, que no se sube al repositorio.

## 10. Skills, agentes y hooks

El flujo de §6 está guardado en `.claude/`:

| Archivo | Qué hace |
| --- | --- |
| `skills/siguiente-spec/SKILL.md` | `/siguiente-spec`: elige la historia, lee las fuentes, escribe la spec y crea la rama (§6.1 y §6.2) |
| `skills/cerrar-spec/SKILL.md` | `/cerrar-spec`: verifica, pide la revisión adversarial, completa la spec y abre el PR sin merge (§6.4 a §6.6) |
| `agents/revisor-adversarial.md` | El agente que revisa el diff contra la spec, el PRD y el DESIGN.md. Solo lee |
| `hooks/lint-archivo.mjs` | Después de cada edición, pasa oxlint por el archivo cambiado y le devuelve al agente los errores y advertencias |
| `hooks/antes-del-pr.mjs` | Antes de abrir un PR desde `spec/NN-slug`, lo bloquea si la spec no tiene escrita la revisión adversarial |

Los hooks usan Node (el mismo del proyecto), así que funcionan igual en Windows y en Linux.
