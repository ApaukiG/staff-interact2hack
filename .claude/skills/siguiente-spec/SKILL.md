---
name: siguiente-spec
description: Toma la siguiente historia pendiente del backlog, escribe su spec en docs/specs/NN-slug.md con la plantilla y crea la rama spec/NN-slug. Úsala cuando Pedro pida «la siguiente spec», una historia concreta (HU-xx) o una deuda técnica (DT-xx) para construir.
---

# /siguiente-spec

Pasos 1 y 2 del flujo de `AGENTS.md` §6. Aquí todavía no se toca el código.

## 1. Elegir la historia

1. Si Pedro nombra una historia (HU-xx) o una deuda (DT-xx), usa esa.
2. Si no, abre `docs/backlog/README.md` y toma la primera historia del Must que esté en `Pendiente`. Si no queda ninguna, toma la deuda de mayor prioridad de `docs/deuda-tecnica.md`.
3. Dile a Pedro cuál tomaste y por qué, en una línea.

## 2. Leer las fuentes antes de escribir

En este orden, y solo lo que toca a la historia:

- `AGENTS.md` (reglas y flujo) y `DESIGN.md` si la historia tiene pantallas.
- `docs/prd/PRD.md`: las reglas R<n> que cita la historia y los supuestos.
- `docs/cliente/demo-2-dic.md` y `docs/cliente/preguntas.md`: lo que dijo el cliente (C-xx, P-xx). Lo más reciente del cliente manda sobre el PRD.
- La historia en `docs/backlog/Ex-….md` y la deuda en `docs/deuda-tecnica.md`, si la hay.
- Una spec anterior parecida en `docs/specs/` como ejemplo de nivel de detalle.

Si algo no está en esas fuentes, no lo inventes: anótalo como supuesto (S-NN-x) o pendiente, y pregunta a Pedro.

## 3. Escribir la spec

1. Número: el siguiente libre en `docs/specs/README.md`. Slug corto en minúsculas con guiones.
2. Copia la plantilla de `docs/specs/README.md` en `docs/specs/NN-slug.md` con **Estado: Borrador**.
3. Llena: historia, reglas que cubre (y lo que no cubre), criterios DADO / CUANDO / ENTONCES, pantallas con sus wireframes en `docs/specs/NN-slug/wireframes/`, tabla de archivos y verificación (V-1, V-2…). Resultados y Pendientes se dejan para el cierre.
4. Agrega la fila al índice de `docs/specs/README.md` y pasa la historia a `En spec` en `docs/backlog/README.md` y en su épica.

## 4. Crear la rama

```bash
git switch main && git pull
git switch -c spec/NN-slug
```

Primer commit: `docs(spec-NN): spec de <funcionalidad>`.

## 5. Antes de implementar

Muestra a Pedro el resumen de la spec (reglas, criterios y supuestos) y espera su visto bueno si hay supuestos abiertos. Después se implementa solo lo que dice la spec, con un commit por paso (`AGENTS.md` §7). Al terminar, usa `/cerrar-spec`.
