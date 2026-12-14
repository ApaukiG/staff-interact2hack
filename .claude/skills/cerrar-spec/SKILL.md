---
name: cerrar-spec
description: Verifica una spec terminada, pide la revisión adversarial a otro agente, completa Resultados y Pendientes, actualiza la deuda técnica y abre el pull request sin hacer merge. Úsala cuando la implementación de una rama spec/NN-slug esté lista.
---

# /cerrar-spec

Pasos 4 a 6 del flujo de `AGENTS.md` §6, en la rama `spec/NN-slug`.

## 1. Verificar

Corre lo que pide la sección «Verificación» de la spec, como mínimo:

- `npm run build`: sin errores.
- `npm run lint`: sin errores ni advertencias.
- Si la spec toca la base de datos: la migración nueva y `supabase/pruebas-rls.sql` en una base de prueba (todas «ok»), y una prueba nueva por cada regla de permisos. La migración en Supabase **solo la aplica Pedro, o el agente con su permiso explícito**.
- Capturas de cada pantalla en `docs/specs/NN-slug/capturas/`, comparadas con sus wireframes.

Lo que no se pueda verificar queda como «Pendiente» con el motivo; nunca como ✅.

## 2. Revisión adversarial

Pide la revisión al agente `revisor-adversarial` (`.claude/agents/revisor-adversarial.md`). Es otro agente: no ve la construcción, solo el diff contra `main`, la spec, el PRD, el DESIGN.md y el AGENTS.md.

Con cada hallazgo: se corrige en la rama (commit `fix(spec-NN): …`) o se anota con su motivo en la spec y, si queda, en `docs/deuda-tecnica.md`.

## 3. Completar la spec

- §7 Resultados: la tabla de verificación y la línea «Revisión adversarial:» con los hallazgos y qué se hizo con cada uno.
- §8 Pendientes: lo que queda fuera, con su motivo.
- Estado: **En revisión**.
- `docs/deuda-tecnica.md` al día: lo que la spec saldó pasa a «Saldadas»; lo nuevo, con su prioridad.

El hook `antes-del-pr` no deja abrir el PR si la línea «Revisión adversarial:» de la spec sigue vacía.

## 4. Abrir el PR

1. `git push -u origin spec/NN-slug` (pide permiso).
2. Abre el PR contra `main` con: antes y después en palabras del cliente, cómo se hizo, la verificación, la revisión adversarial y lo que falta.
3. Anota el número del PR en la spec y en el índice.
4. **No hagas merge.** Pedro revisa y une (`AGENTS.md` §6.6). Después, la spec pasa a «Hecha» y la historia a «Hecho».
