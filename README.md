# Staff Interact2Hack

Herramienta web para organizar al staff del **Interact2Hack** (USFQ). El organizador crea tareas con checklist, lugar y hora de vencimiento y las asigna a estudiantes; cada estudiante las ejecuta desde su celular, y el tablero muestra en vivo qué está por vencer, qué venció y qué se completó. Reemplaza al grupo de WhatsApp donde las tareas se pierden.

Proyecto final de Desarrollo Web 2 · Pedro Apauki Guandinango Vinueza · Cliente: Andrés Parra.

## Estado

**Prototipo navegable** (Avance 3, presentado al cliente el 2 de diciembre de 2026). Funciona el recorrido principal del Must con datos de prueba en memoria: los datos vuelven al inicio al recargar. Todavía no hay inicio de sesión real ni base de datos; lo pendiente está en [`docs/deuda-tecnica.md`](docs/deuda-tecnica.md) y lo que pidió el cliente en [`docs/cliente/demo-2-dic.md`](docs/cliente/demo-2-dic.md).

La aplicación no está publicada: la demostración es local.

## Cómo correrlo

Requisitos: Node.js 22 o superior.

```bash
npm install
npm run dev
```

Abre `http://localhost:5173` y elige con quién entrar (modo demo):

| Usuario | Perfil | Qué ve |
| --- | --- | --- |
| Andrés Parra | Administrador | Tablero por prioridad, crear, editar y asignar tareas |
| Apauki Guandinango, Ana Torres, Luis Paredes, Sofía Cevallos | Staff | Sus tareas en vista de celular, checklist, historial y cuenta |

Para cambiar de usuario: **Salir** (administrador) o **Cuenta → Cerrar sesión** (staff).

## Recorrido para probar

1. Entra como **Andrés Parra** → **Nueva tarea**. Llena título, vencimiento, lugar y pasos, y asígnala a Apauki.
2. **Salir** → entra como **Apauki**. Abre la tarea, marca los pasos y usa **Desliza para finalizar**.
3. **Cerrar sesión** → entra como **Andrés Parra**. La tarea aparece en **Completadas** con el nombre de quien la hizo.

## Documentación

| Documento | Contenido |
| --- | --- |
| [`docs/prd/PRD.md`](docs/prd/PRD.md) | Requisitos: alcance, reglas R1–R29, épicas |
| [`DESIGN.md`](DESIGN.md) | Sistema de diseño «Credencial Neón»: tokens, componentes y verificaciones |
| [`docs/diseno/brand-board.html`](docs/diseno/brand-board.html) | Brand board generado desde el DESIGN.md |
| [`docs/cliente/`](docs/cliente/) | Preguntas al cliente y notas de cada presentación |
| [`AGENTS.md`](AGENTS.md) | Stack, convenciones y reglas para trabajar en el repo |

## Stack

React 19 · TypeScript · Vite · CSS con variables (tokens del DESIGN.md) · fuentes locales. Próxima etapa: Supabase (Auth y base de datos con RLS).
