-- Spec 03 · V-3: pruebas de seguridad (RLS y funciones) haciéndose pasar por cada usuario de prueba.
-- Se ejecuta en el SQL Editor. Todo va dentro de una transacción que se deshace al final: no cambia datos.
-- Cada prueba devuelve una fila con su resultado esperado y el obtenido.

begin;

create temporary table resultados (prueba text, esperado text, obtenido text) on commit drop;
grant all on resultados to authenticated, anon;
-- Ids reales leídos antes de cambiar de rol, para probar accesos directos por id.
create temporary table _t on commit drop as select id, titulo from public.tareas;
create temporary table _u on commit drop as select id, correo from public.perfiles;
grant select on _t, _u to authenticated, anon;

create function pg_temp.como(correo text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    json_build_object('sub', (select id from _u where _u.correo = como.correo), 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;

create function pg_temp.intenta(prueba text, sql text) returns void language plpgsql as $$
declare filas int;
begin
  execute sql;
  get diagnostics filas = row_count;
  insert into resultados values (prueba, 'bloqueado', case when filas = 0 then 'bloqueado (0 filas)' else 'PERMITIDO (' || filas || ' filas)' end);
exception when others then
  insert into resultados values (prueba, 'bloqueado', 'bloqueado: ' || sqlerrm);
end $$;

-- ───────── Staff: Luis Paredes
select pg_temp.como('guandinangoapauki+staff2@gmail.com');
insert into resultados select 'Luis ve solo sus tareas y las urgentes (R14, R18)', 'Armar el registro de equipos, Reponer agua en las mesas, Revisar sonido y proyector',
  string_agg(titulo, ', ' order by titulo) from public.tareas;
insert into resultados select 'Luis no ve los pasos de una tarea ajena', '0', count(*)::text from public.pasos
  where tarea_id = (select id from _t where titulo = 'Guiar a los jurados al Salón Azul');
insert into resultados select 'Luis ve perfiles: él, su compañera de tarea y nadie más', 'Ana Torres, Luis Paredes',
  string_agg(nombre, ', ' order by nombre) from public.perfiles;
select pg_temp.intenta('Luis no crea tareas', $q$insert into public.tareas (titulo, vence, lugar_id) select 'x', now() + interval '1 day', id from public.lugares limit 1$q$);
select pg_temp.intenta('Luis no crea lugares', $q$insert into public.lugares (nombre) values ('Aula pirata')$q$);
select pg_temp.intenta('Luis no se cambia a administrador', $q$update public.perfiles set perfil = 'admin' where correo = 'guandinangoapauki+staff2@gmail.com'$q$);
select pg_temp.intenta('Luis no marca pasos directo en la tabla', $q$update public.pasos set hecho = true$q$);
select pg_temp.intenta('Luis no usa guardar_tarea', $q$select public.guardar_tarea(null, 'x', now() + interval '1 day', (select id from public.lugares limit 1), false, null, '[{"texto":"a"}]', null)$q$);
select pg_temp.intenta('Luis no finaliza con pasos pendientes (R8)', $q$select public.finalizar_tarea((select id from public.tareas where titulo = 'Revisar sonido y proyector'), null)$q$);

-- ───────── Staff: Ana Torres
reset role;
create temporary table _p on commit drop as select p.id, t.titulo from public.pasos p join public.tareas t on t.id = p.tarea_id;
grant select on _p to authenticated;
select pg_temp.como('guandinangoapauki+staff@gmail.com');
select pg_temp.intenta('Ana no marca pasos de una tarea ajena', $q$select public.marcar_paso((select id from _p where titulo = 'Armar el registro de equipos' limit 1), true)$q$);
insert into resultados select 'Ana no ve la tarea ajena «Armar el registro de equipos»', '0', count(*)::text from public.tareas where titulo = 'Armar el registro de equipos';
-- Ana marca un paso de su tarea: debe pasar a en ejecución (R6)
select public.marcar_paso((select p.id from public.pasos p join public.tareas t on t.id = p.tarea_id where t.titulo = 'Guiar a los jurados al Salón Azul' and p.orden = 1), true);
select public.marcar_paso((select p.id from public.pasos p join public.tareas t on t.id = p.tarea_id where t.titulo = 'Guiar a los jurados al Salón Azul' and p.orden = 1), false);
insert into resultados select 'R6: marcar y desmarcar deja la tarea iniciada', 'iniciada', case when iniciada_en is not null then 'iniciada' else 'no iniciada' end
  from public.tareas where titulo = 'Guiar a los jurados al Salón Azul';
select pg_temp.intenta('Ana no se pone como completadora con un update directo (R24)', $q$update public.tareas set completada_por = auth.uid() where titulo = 'Guiar a los jurados al Salón Azul'$q$);

-- ───────── Administrador
select pg_temp.como('guandinangoapauki+admin@gmail.com');
insert into resultados select 'El administrador ve todas las tareas (R27)', '7', count(*)::text from public.tareas;
select pg_temp.intenta('El administrador no edita una tarea en ejecución (R7)', $q$update public.tareas set titulo = 'Cambio' where titulo = 'Guiar a los jurados al Salón Azul'$q$);
select pg_temp.intenta('El administrador no edita una completada (R16)', $q$update public.tareas set titulo = 'Cambio' where titulo = 'Colocar señalética de baños'$q$);
select pg_temp.intenta('guardar_tarea rechaza una tarea en ejecución (R7)', $q$select public.guardar_tarea((select id from public.tareas where titulo = 'Guiar a los jurados al Salón Azul'), 'x', now() + interval '1 day', (select id from public.lugares limit 1), false, null, '[{"texto":"a"}]', null)$q$);
select pg_temp.intenta('Nadie borra tareas (R21)', $q$delete from public.tareas$q$);
select pg_temp.intenta('No se asigna staff no disponible (R15): Luis a las 09:00', $q$select public.guardar_tarea(null, 'Abrir la puerta principal', '2026-12-15 09:00 America/Guayaquil', (select id from public.lugares limit 1), false, null, '[{"texto":"Abrir"}]', array[(select id from _u where correo = 'guandinangoapauki+staff2@gmail.com')])$q$);
select pg_temp.intenta('Lugar repetido sin tildes ni mayúsculas (R31)', $q$insert into public.lugares (nombre) values ('  salon   AZUL ')$q$);
select pg_temp.intenta('El administrador no ejecuta tareas', $q$select public.marcar_paso((select id from public.pasos limit 1), true)$q$);
insert into resultados select 'El administrador crea una tarea válida con guardar_tarea', 'creada',
  case when public.guardar_tarea(null, 'Cerrar el Teatro Shakespeare', '2026-12-14 17:00 America/Guayaquil', (select id from public.lugares where nombre = 'Teatro Shakespeare'), false, null,
    '[{"texto":"Apagar las luces"},{"texto":"Cerrar con llave"}]', array[(select id from _u where correo = 'guandinangoapauki+staff@gmail.com')]) is not null then 'creada' else 'no' end;

-- ───────── Sin sesión
reset role;
select set_config('request.jwt.claims', '', true);
set local role anon;
insert into resultados select 'Sin sesión no se ve ninguna tarea', '0', count(*)::text from public.tareas;
reset role;

select * from resultados;
rollback;
