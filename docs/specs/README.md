# Specs

Una spec por funcionalidad, en `docs/specs/NN-slug.md`, con su rama `spec/NN-slug` y un pull request. La spec se escribe **antes** de tocar el código y se completa (Resultados y Pendientes) antes de abrir el PR.

- Wireframes de la sección «Pantallas»: `docs/specs/NN-slug/wireframes/`
- Capturas de verificación: `docs/specs/NN-slug/capturas/`

## Índice

| Spec | Historias | Estado | PR |
| --- | --- | --- | --- |
| [01 · Observaciones del organizador](01-observaciones-admin.md) | HU-10 | Hecha | #4 |
| [02 · Gestión de lugares](02-lugares.md) | HU-11 | Hecha | #5 |
| [03 · Base de datos, seguridad e inicio de sesión](03-supabase.md) | HU-01 y persistencia | Hecha | #6 |
| [04 · Gestión de usuarios](04-usuarios.md) | HU-04, HU-05, HU-06 | Hecha | #8 |
| [05 · Mensaje con las credenciales para WhatsApp](05-mensaje-credenciales.md) | HU-04 (credenciales) | Hecha | #9 |
| [06 · Recuperar y cambiar la contraseña](06-contrasenas.md) | HU-02, HU-03 | Hecha | #12 |
| [07 · Bloqueo «En edición» entre administradores](07-bloqueo-edicion.md) | HU-17 | En revisión | #15 |

## Plantilla

Copia todo lo que está debajo de la línea en `docs/specs/NN-slug.md` y reemplaza lo que va entre `<…>`.

---

```markdown
# NN · <Título de la funcionalidad>

**Estado:** Borrador | En curso | En revisión | Hecha
**Rama:** `spec/NN-slug` · **PR:** #<número>
**Historias:** HU-xx, HU-yy (`docs/backlog/Ex-….md`)

## 1. Historia

**Como** <perfil>, **quiero** <acción>, **para** <beneficio>.

## 2. Reglas que cubre

| Regla | Qué dice | Cómo se cumple |
| --- | --- | --- |
| R<n> | <texto corto del PRD> | <dónde y cómo lo hace el código> |
| C-<n> / P-<n> | <lo que dijo el cliente> | <…> |

Lo que **no** cubre esta spec (va en otra): <…>

## 3. Criterios de aceptación

- [ ] **DADO** <contexto>, **CUANDO** <acción>, **ENTONCES** <resultado observable>.
- [ ] …

## 4. Pantallas

| Pantalla | Ruta | Wireframe |
| --- | --- | --- |
| <nombre> | `#/…` | [wireframes/<archivo>.png](NN-slug/wireframes/<archivo>.png) |

Componentes del DESIGN.md §7 que usa: <Insignia, Tarjeta…>. Tokens nuevos: <ninguno | cuáles y por qué>.

## 5. Archivos

| Archivo | Cambio | Para qué |
| --- | --- | --- |
| `src/…` | Nuevo / Modificado | <…> |

## 6. Verificación

| # | Cómo se verifica | Resultado esperado |
| --- | --- | --- |
| V-1 | `npm run build` | Sin errores |
| V-2 | `npm run lint` | Sin errores |
| V-3 | <recorrido manual o prueba> | <…> |
| V-4 | Captura de cada pantalla junto a su wireframe | Coinciden en estructura, textos y estados |

## 7. Resultados

| # | Resultado | Evidencia |
| --- | --- | --- |
| V-1 | ✅ / ❌ | <salida o captura> |

Revisión adversarial: <resumen de los hallazgos y qué se hizo con cada uno>.

## 8. Pendientes

- <lo que quedó fuera, con su motivo y dónde se anotó (deuda técnica, pregunta al cliente…)>
```
