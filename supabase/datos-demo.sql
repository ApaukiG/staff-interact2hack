-- Datos de demostración del Interact2Hack (spec 03). No es una migración: se carga una vez en el SQL Editor.
-- Requiere los usuarios de prueba creados en Authentication (sus correos se buscan aquí; no hay ids fijos).
-- Antes de ejecutarlo, cambia los dos correos de ejemplo por los de tus usuarios de staff (no se suben al repositorio).
-- Las horas son de Ecuador y rodean la presentación final del lunes 14 de diciembre de 2026 (12:00–14:00).

begin;

create temporary table _ids on commit drop as
select
  (select id from public.perfiles where correo = 'correo-de-ana@ejemplo.com')  as ana,
  (select id from public.perfiles where correo = 'correo-de-luis@ejemplo.com') as luis,
  (select id from public.lugares where nombre = 'Casa Blanca')                 as casa_blanca,
  (select id from public.lugares where nombre = 'Salón Azul')                  as salon_azul,
  (select id from public.lugares where nombre = 'Da Vinci')                    as da_vinci,
  (select id from public.lugares where nombre = 'Teatro Calderón de la Barca') as calderon,
  (select id from public.lugares where nombre = 'Teatro Shakespeare')          as shakespeare;

do $$ begin
  if exists (select 1 from _ids where ana is null or luis is null) then
    raise exception 'No encuentro a los usuarios de staff: revisa los correos de arriba.';
  end if;
end $$;

-- Crea una tarea con sus pasos y responsables. Devuelve su id.
create function pg_temp.tarea(p_titulo text, p_vence text, p_lugar uuid, p_urgente boolean, p_obs text,
                              p_pasos text[], p_responsables uuid[]) returns uuid
language plpgsql as $$
declare v uuid; i int;
begin
  insert into public.tareas (titulo, vence, lugar_id, urgente, observaciones_admin)
  values (p_titulo, (p_vence || ' America/Guayaquil')::timestamptz, p_lugar, p_urgente, p_obs) returning id into v;
  for i in 1 .. array_length(p_pasos, 1) loop
    insert into public.pasos (tarea_id, orden, texto) values (v, i, p_pasos[i]);
  end loop;
  insert into public.tarea_responsables (tarea_id, perfil_id) select v, r from unnest(p_responsables) r;
  return v;
end $$;

select pg_temp.tarea('Revisar sonido y proyector', '2026-12-14 12:45', calderon, false,
  'El control del proyector está en la bodega del segundo piso; pide la llave en seguridad.',
  array['Encender el proyector y probar la imagen', 'Probar los dos micrófonos inalámbricos', 'Revisar el cable HDMI del atril', 'Avisar al organizador que todo está listo'],
  array[ana, luis]) from _ids;

select pg_temp.tarea('Guiar a los jurados al Salón Azul', '2026-12-14 13:30', casa_blanca, false, null,
  array['Recibir a los jurados en la entrada', 'Entregar credenciales', 'Acompañarlos al Salón Azul'],
  array[ana]) from _ids;

select pg_temp.tarea('Reponer agua en las mesas', '2026-12-14 12:30', da_vinci, true, null,
  array['Retirar las botellas vacías', 'Colocar dos botellas por mesa'],
  array[]::uuid[]) from _ids;

select pg_temp.tarea('Preparar el almuerzo de los jurados', '2026-12-14 15:00', salon_azul, false, null,
  array['Confirmar el pedido con catering', 'Montar la mesa'],
  array[]::uuid[]) from _ids;

select pg_temp.tarea('Probar el internet del Da Vinci', '2026-12-13 10:00', da_vinci, false, null,
  array['Conectarse a la red del evento', 'Hacer una prueba de velocidad'],
  array[ana]) from _ids;

select pg_temp.tarea('Armar el registro de equipos', '2026-12-12 18:00', casa_blanca, false, null,
  array['Colocar la mesa de registro', 'Imprimir la lista de equipos', 'Preparar las pulseras'],
  array[luis]) from _ids;

-- Una tarea ya completada por Ana, para el historial y el grupo «Completadas».
-- Las columnas de avance y cierre solo cambian con app.desde_funcion activo (trigger proteger_columnas).
with t as (
  select pg_temp.tarea('Colocar señalética de baños', '2026-12-12 17:00', shakespeare, false,
    'Los carteles están impresos en la mesa de registro.',
    array['Pegar carteles en el pasillo', 'Pegar carteles en las puertas'], array[ana]) as id from _ids
)
select set_config('app.desde_funcion', 'si', true) from t;
update public.pasos set hecho = true
  where tarea_id = (select id from public.tareas where titulo = 'Colocar señalética de baños');
update public.tareas set iniciada_en = '2026-12-12 16:20 America/Guayaquil', completada_en = '2026-12-12 16:40 America/Guayaquil',
  completada_por = (select ana from _ids), observaciones = 'Faltó un cartel en el segundo piso.'
  where titulo = 'Colocar señalética de baños';
select set_config('app.desde_funcion', '', true);

commit;
