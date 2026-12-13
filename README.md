# Staff Interact2Hack

Herramienta web para organizar al staff del **Interact2Hack** (USFQ). El organizador crea tareas con checklist, lugar y hora de vencimiento y las asigna a estudiantes; cada estudiante las ejecuta desde su celular, y el tablero muestra en vivo qué está por vencer, qué venció y qué se completó. Reemplaza al grupo de WhatsApp donde las tareas se pierden.

Proyecto final de Desarrollo Web 2 (USFQ) · **Integrante:** Pedro Apauki Guandinango Vinueza (trabaja solo) · **Cliente:** Andrés Parra.

## Estado

Versión conectada a **Supabase**: inicio de sesión real, datos guardados en la base de datos, permisos con RLS y actualización en tiempo real (el tablero ve el avance del staff sin recargar). Lo pendiente está en [`docs/deuda-tecnica.md`](docs/deuda-tecnica.md) y lo que pidió el cliente, con cómo se resolvió, en [`docs/cliente/demo-2-dic.md`](docs/cliente/demo-2-dic.md).

**URL de acceso:** <https://staff-interact2hack.vercel.app>

## Cómo correrlo

Requisitos: Node.js 22 o superior y un proyecto de Supabase.

1. Instala las dependencias: `npm install`.
2. Copia `.env.example` como `.env.local` y completa la URL y la clave **pública** (publishable) del proyecto (*Project Settings → API*). Nunca la `service_role` ni la *secret key*. `.env.local` no se sube al repositorio.
3. En el proyecto de Supabase:
   - aplica las migraciones de `supabase/migrations/` en orden;
   - en *Authentication → Sign In / Providers*, desactiva «Allow new users to sign up» (R1: no hay registro público);
   - publica la función de servidor que crea y elimina usuarios: `npx supabase functions deploy usuarios --project-ref <id-del-proyecto>` (necesita la [CLI de Supabase](https://supabase.com/docs/guides/cli) con sesión iniciada). Supabase le da la `service_role` por su cuenta: no se configura nada más y nunca va en el frontend ni en Vercel;
   - crea **solo el primer administrador** en *Authentication → Users* (R3) y márcalo desde el *SQL Editor* con `update public.perfiles set perfil = 'admin' where correo = '…'`. El resto de usuarios los crea ese administrador desde la app, en **Usuarios** (spec 04), con una contraseña temporal que entrega en persona;
   - configura el correo (spec 06): en *Authentication → Emails → SMTP Settings*, un SMTP propio (por ejemplo, Gmail con una «contraseña de aplicación»: `smtp.gmail.com`, puerto 465); en *Templates → Reset password*, el asunto y el texto de `docs/specs/06-contrasenas/correo-recuperacion.html`; en *Sign In / Providers → Email*, «Require current password when changing password»; y en *Authentication → URL Configuration*, la Site URL de producción y, como Redirect URLs, la de producción, la de las vistas previas de Vercel y `http://localhost:5173`. La contraseña del SMTP solo va en Supabase;
   - opcional: carga `supabase/datos-demo.sql` para tener tareas de ejemplo, después de poner arriba los correos de tus usuarios de staff;
   - opcional: ejecuta `supabase/pruebas-rls.sql` (también con tus correos arriba). Revisa permisos dentro de una transacción que se deshace y cada fila debe salir «ok».
4. `npm run dev` y abre `http://localhost:5173`.

### Despliegue

La app está publicada en **Vercel**, conectada a este repositorio: cada merge a `main` publica producción y cada pull request genera una vista previa.

- En *Settings → Environment Variables* del proyecto van `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` con el tipo **Config** (Vercel no deja guardar como *Secret* las variables con prefijo `VITE_`, porque se envían al navegador). Nunca la `service_role`.
- Las variables se leen al construir: después de cambiarlas hay que volver a publicar.
- No hace falta `vercel.json`: el enrutador usa el hash de la URL (`#/tareas`), así que no hay rutas que reescribir.

Las credenciales de los usuarios de prueba (un administrador y un miembro del staff) se entregan por D2L; **no** están en este repositorio.

## Recorrido para probar

1. Entra como **administrador** → **Nueva tarea**. Llena título, vencimiento, lugar y pasos, y asígnala a alguien del staff disponible a esa hora.
2. **Salir** → entra como **staff** (mejor en un celular o en vista de celular). Abre la tarea, marca los pasos y usa **Desliza para finalizar**.
3. Con el tablero abierto en otra ventana, la tarea cambia de grupo sola: «En ejecución» al marcar el primer paso, «Completadas» al finalizar.

## Documentación

| Documento | Contenido |
| --- | --- |
| [`docs/prd/PRD.md`](docs/prd/PRD.md) | Requisitos: alcance, reglas R1–R29, épicas |
| [`DESIGN.md`](DESIGN.md) | Sistema de diseño «Credencial Neón»: tokens, componentes y verificaciones |
| [`docs/diseno/brand-board.html`](docs/diseno/brand-board.html) | Brand board generado desde el DESIGN.md |
| [`docs/cliente/`](docs/cliente/) | Preguntas al cliente y notas de cada presentación |
| [`AGENTS.md`](AGENTS.md) | Stack, convenciones y reglas para trabajar en el repo |

## Stack

React 19 · TypeScript · Vite · CSS con variables (tokens del DESIGN.md) · fuentes locales · Supabase (Auth, Postgres con RLS y Realtime).
