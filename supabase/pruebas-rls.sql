-- Spec 03 · V-3: pruebas de seguridad (RLS y funciones) haciéndose pasar por cada usuario de prueba.
-- Se ejecuta en el SQL Editor. Todo va dentro de una transacción que se deshace al final: no cambia datos.
-- Cada prueba devuelve una fila con su resultado esperado y el obtenido.

begin;

-- Correos de los usuarios de prueba (creados en Auth según el README). Cámbialos aquí si usas otros.
create temporary table _c (rol text primary key, correo text not null) on commit drop;
insert into _c values
  ('admin',  'correo-del-admin@ejemplo.com'),
  ('staff',  'correo-de-ana@ejemplo.com'),
  ('staff2', 'correo-de-luis@ejemplo.com');

create temporary table resultados (n serial, prueba text, esperado text, obtenido text) on commit drop;
grant all on resultados to authenticated, anon, service_role;
grant usage on sequence resultados_n_seq to authenticated, anon, service_role;
-- Ids reales leídos antes de cambiar de rol, para probar accesos directos por id.
create temporary table _t on commit drop as select id, titulo, urgente from public.tareas where not eliminada;
create temporary table _u on commit drop as select p.id, c.rol from public.perfiles p join _c c on c.correo = p.correo;
grant select on _t, _u, _c to authenticated, anon, service_role;

create function pg_temp.como(rol text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    json_build_object('sub', (select id from _u where _u.rol = como.rol), 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;

create function pg_temp.id_de(rol text) returns uuid language sql as $$ select id from _u where _u.rol = id_de.rol $$;

create function pg_temp.intenta(prueba text, sql text) returns void language plpgsql as $$
declare filas int;
begin
  execute sql;
  get diagnostics filas = row_count;
  insert into resultados (prueba, esperado, obtenido)
    values (prueba, 'bloqueado', case when filas = 0 then 'bloqueado (0 filas)' else 'PERMITIDO (' || filas || ' filas)' end);
exception when others then
  insert into resultados (prueba, esperado, obtenido) values (prueba, 'bloqueado', 'bloqueado: ' || sqlerrm);
end $$;

create function pg_temp.logra(prueba text, sql text) returns void language plpgsql as $$
begin
  execute sql;
  insert into resultados (prueba, esperado, obtenido) values (prueba, 'permitido', 'permitido');
exception when others then
  insert into resultados (prueba, esperado, obtenido) values (prueba, 'permitido', 'FALLÓ: ' || sqlerrm);
end $$;

insert into resultados (prueba, esperado, obtenido)
  select 'Los tres usuarios de prueba existen', '3', count(*)::text from _u;

-- ───────── Staff: Luis Paredes
select pg_temp.como('staff2');
insert into resultados (prueba, esperado, obtenido) select 'Luis ve solo sus tareas y las urgentes (R14, R18)',
  'Armar el registro de equipos, Reponer agua en las mesas, Revisar sonido y proyector',
  string_agg(titulo, ', ' order by titulo) from public.tareas where not eliminada;
insert into resultados (prueba, esperado, obtenido) select 'Luis ve todas las urgentes aunque no sean suyas (R18)',
  (select count(*) from _t where urgente)::text, count(*)::text from public.tareas where urgente and not eliminada;
insert into resultados (prueba, esperado, obtenido) select 'Luis no ve los pasos de una tarea ajena', '0', count(*)::text from public.pasos
  where tarea_id = (select id from _t where titulo = 'Guiar a los jurados al Salón Azul');
insert into resultados (prueba, esperado, obtenido) select 'Luis ve perfiles: él, su compañera de tarea y nadie más', 'Ana Torres, Luis Paredes',
  string_agg(nombre, ', ' order by nombre) from public.perfiles;
select pg_temp.intenta('Luis no crea tareas', $q$insert into public.tareas (titulo, vence, lugar_id) select 'x', now() + interval '1 day', id from public.lugares limit 1$q$);
select pg_temp.intenta('Luis no crea lugares', $q$insert into public.lugares (nombre) values ('Aula pirata')$q$);
select pg_temp.intenta('Luis no se cambia a administrador', $q$update public.perfiles set perfil = 'admin' where id = auth.uid()$q$);
select pg_temp.intenta('Luis no marca pasos directo en la tabla', $q$update public.pasos set hecho = true$q$);
select pg_temp.intenta('Luis no usa guardar_tarea', $q$select public.guardar_tarea(null, 'x', now() + interval '1 day', (select id from public.lugares limit 1), false, null, '[{"texto":"a"}]', null)$q$);
select pg_temp.intenta('Luis no finaliza con pasos pendientes (R8)', $q$select public.finalizar_tarea((select id from public.tareas where titulo = 'Revisar sonido y proyector'), null)$q$);

-- ───────── Staff: Ana Torres
reset role;
create temporary table _p on commit drop as select p.id, p.orden, t.titulo from public.pasos p join public.tareas t on t.id = p.tarea_id;
grant select on _p to authenticated;
select pg_temp.como('staff');
select pg_temp.intenta('Ana no marca pasos de una tarea ajena', $q$select public.marcar_paso((select id from _p where titulo = 'Armar el registro de equipos' limit 1), true)$q$);
insert into resultados (prueba, esperado, obtenido) select 'Ana no ve la tarea ajena «Armar el registro de equipos»', '0', count(*)::text from public.tareas where titulo = 'Armar el registro de equipos';
-- Ana marca un paso de su tarea: debe pasar a en ejecución (R6)
select public.marcar_paso((select id from _p where titulo = 'Guiar a los jurados al Salón Azul' and orden = 1), true);
select public.marcar_paso((select id from _p where titulo = 'Guiar a los jurados al Salón Azul' and orden = 1), false);
insert into resultados (prueba, esperado, obtenido) select 'R6: marcar y desmarcar deja la tarea iniciada', 'iniciada', case when iniciada_en is not null then 'iniciada' else 'no iniciada' end
  from public.tareas where titulo = 'Guiar a los jurados al Salón Azul';
select pg_temp.intenta('Ana no se pone como completadora con un update directo (R24)', $q$update public.tareas set completada_por = auth.uid() where titulo = 'Guiar a los jurados al Salón Azul'$q$);

-- ───────── Administrador
select pg_temp.como('admin');
insert into resultados (prueba, esperado, obtenido) select 'El administrador ve todas las tareas (R27)', (select count(*) from _t)::text, count(*)::text from public.tareas where not eliminada;
select pg_temp.intenta('El administrador no edita una tarea en ejecución (R7)', $q$update public.tareas set titulo = 'Cambio' where titulo = 'Guiar a los jurados al Salón Azul'$q$);
select pg_temp.intenta('El administrador no edita una completada (R16)', $q$update public.tareas set titulo = 'Cambio' where titulo = 'Colocar señalética de baños'$q$);
select pg_temp.intenta('guardar_tarea rechaza una tarea en ejecución (R7)', $q$select public.guardar_tarea((select id from public.tareas where titulo = 'Guiar a los jurados al Salón Azul'), 'x', now() + interval '1 day', (select id from public.lugares limit 1), false, null, '[{"texto":"a"}]', null)$q$);
select pg_temp.intenta('El administrador no marca pasos directo en la tabla (R6)', $q$update public.pasos set hecho = true$q$);
select pg_temp.intenta('El administrador no reordena pasos de una tarea en ejecución (R7)', $q$update public.pasos set orden = 9 where tarea_id = (select id from _t where titulo = 'Guiar a los jurados al Salón Azul')$q$);
select pg_temp.intenta('El administrador no agrega pasos a una tarea en ejecución (R7)', $q$insert into public.pasos (tarea_id, orden, texto) select id, 9, 'Paso extra' from _t where titulo = 'Guiar a los jurados al Salón Azul'$q$);
select pg_temp.intenta('El administrador no escribe las observaciones del staff (R22)', $q$update public.tareas set observaciones = 'Falsa' where titulo = 'Armar el registro de equipos'$q$);
select pg_temp.intenta('El administrador no marca quién completó (R24)', $q$update public.tareas set completada_por = auth.uid() where titulo = 'Armar el registro de equipos'$q$);
select pg_temp.intenta('Nadie borra tareas (R21)', $q$delete from public.tareas$q$);
select pg_temp.intenta('No se asigna staff no disponible (R15): Luis a las 09:00', $q$select public.guardar_tarea(null, 'Abrir la puerta principal', '2026-12-15 09:00 America/Guayaquil', (select id from public.lugares limit 1), false, null, '[{"texto":"Abrir"}]', array[pg_temp.id_de('staff2')])$q$);
select pg_temp.intenta('guardar_tarea pide al menos un paso (R8)', $q$select public.guardar_tarea(null, 'Tarea sin pasos', now() + interval '1 day', (select id from public.lugares limit 1), false, null, '[{"texto":"  "}]', null)$q$);
select pg_temp.intenta('Lugar repetido sin tildes ni mayúsculas (R31)', $q$insert into public.lugares (nombre) values ('  salon   AZUL ')$q$);
select pg_temp.intenta('El administrador no ejecuta tareas', $q$select public.marcar_paso((select id from public.pasos limit 1), true)$q$);
select pg_temp.intenta('El administrador no se desactiva a sí mismo', $q$update public.perfiles set activo = false where id = auth.uid()$q$);
select pg_temp.intenta('El administrador no se quita su perfil', $q$update public.perfiles set perfil = 'staff' where id = auth.uid()$q$);
select pg_temp.intenta('El correo del perfil no se cambia desde la API', $q$update public.perfiles set correo = 'otro@ejemplo.com' where id = pg_temp.id_de('staff2')$q$);
insert into resultados (prueba, esperado, obtenido) select 'El administrador crea una tarea válida con guardar_tarea', 'creada',
  case when public.guardar_tarea(null, 'Cerrar el Teatro Shakespeare', '2026-12-14 17:00 America/Guayaquil', (select id from public.lugares where nombre = 'Teatro Shakespeare'), false, null,
    '[{"texto":"Apagar las luces"},{"texto":"Cerrar con llave"}]', array[pg_temp.id_de('staff')]) is not null then 'creada' else 'no' end;

-- ───────── R28: dos finalizaciones de la misma tarea
reset role;
create temporary table _n on commit drop as
  select p.id from public.pasos p join public.tareas t on t.id = p.tarea_id where t.titulo = 'Cerrar el Teatro Shakespeare';
grant select on _n to authenticated;
select pg_temp.como('staff');
select public.marcar_paso(id, true) from _n;
select pg_temp.logra('Ana finaliza su tarea con todos los pasos', $q$select public.finalizar_tarea((select id from public.tareas where titulo = 'Cerrar el Teatro Shakespeare'), 'Todo cerrado')$q$);
select pg_temp.intenta('La misma tarea no se finaliza dos veces (R28)', $q$select public.finalizar_tarea((select id from public.tareas where titulo = 'Cerrar el Teatro Shakespeare'), null)$q$);
select pg_temp.intenta('Ana no desmarca pasos de una tarea completada', $q$select public.marcar_paso((select id from _n limit 1), false)$q$);

-- ───────── R7 y R25 en una tarea vencida que ya empezó
reset role;
-- Preparación: la tarea venció hace una hora (sus responsables quedan disponibles a cualquier hora para la prueba).
update public.perfiles set disponible_desde = 0, disponible_hasta = 24
  where id in (select perfil_id from public.tarea_responsables r join _t on _t.id = r.tarea_id where _t.titulo = 'Guiar a los jurados al Salón Azul');
select set_config('app.desde_funcion', 'si', true);
update public.tareas set vence = now() - interval '1 hour' where titulo = 'Guiar a los jurados al Salón Azul';
select set_config('app.desde_funcion', '', true);
select pg_temp.como('admin');
select pg_temp.intenta('Una vencida en ejecución no se elimina (R7)', $q$update public.tareas set eliminada = true where titulo = 'Guiar a los jurados al Salón Azul'$q$);
select pg_temp.intenta('Una vencida en ejecución no cambia su título (R7)', $q$update public.tareas set titulo = 'Cambio' where titulo = 'Guiar a los jurados al Salón Azul'$q$);
select pg_temp.logra('Una vencida en ejecución se reprograma con guardar_tarea (R25)', $q$select public.guardar_tarea((select id from public.tareas where titulo = 'Guiar a los jurados al Salón Azul'),
  'Título ignorado', '2026-12-14 15:00 America/Guayaquil', (select lugar_id from public.tareas where titulo = 'Guiar a los jurados al Salón Azul'), false, null, '[]',
  array(select perfil_id from public.tarea_responsables r join public.tareas t on t.id = r.tarea_id where t.titulo = 'Guiar a los jurados al Salón Azul'))$q$);
insert into resultados (prueba, esperado, obtenido) select 'Al reprogramar se conservan título y avance (R25)', 'Guiar a los jurados al Salón Azul · iniciada',
  titulo || ' · ' || case when iniciada_en is not null then 'iniciada' else 'no iniciada' end
  from public.tareas where id = (select id from _t where titulo = 'Guiar a los jurados al Salón Azul');

-- ───────── Spec 07 · R17: dos administradores no editan la misma tarea a la vez
reset role;
-- Un segundo administrador solo para esta prueba (se deshace con el rollback del final).
insert into auth.users (id, email, raw_user_meta_data, raw_app_meta_data)
  values (gen_random_uuid(), 'admin-dos@ejemplo.com', '{"nombre":"Admin Dos"}', '{"perfil":"admin"}');
insert into _u select id, 'admin2' from public.perfiles where correo = 'admin-dos@ejemplo.com';
select pg_temp.como('admin');
select public.guardar_tarea(null, 'Probar los micrófonos del Salón Azul', '2026-12-14 17:00 America/Guayaquil',
  (select id from public.lugares where nombre = 'Salón Azul'), false, null,
  '[{"texto":"Probar el micrófono inalámbrico"},{"texto":"Cambiar las pilas"}]', array[pg_temp.id_de('staff')]);
reset role;
create temporary table _m on commit drop as select id from public.tareas where titulo = 'Probar los micrófonos del Salón Azul';
grant select on _m to authenticated, anon;
select pg_temp.como('admin');
insert into resultados (prueba, esperado, obtenido) select 'El primer administrador toma la marca de edición (R17)', 'tomada',
  coalesce(public.tomar_edicion((select id from _m)), 'tomada');
select pg_temp.como('admin2');
insert into resultados (prueba, esperado, obtenido) select 'Otro administrador no la toma: recibe el nombre de quien edita (R17)',
  (select nombre from public.perfiles where id = pg_temp.id_de('admin')), coalesce(public.tomar_edicion((select id from _m)), 'tomada');
insert into resultados (prueba, esperado, obtenido) select 'Otro administrador ve la marca vigente (R17)', '1',
  count(*)::text from public.ediciones where tarea_id = (select id from _m) and admin_id = pg_temp.id_de('admin') and hasta > now();
select pg_temp.intenta('Otro administrador no guarda una tarea en edición (R17)', $q$select public.guardar_tarea((select id from _m), 'Cambio', '2026-12-14 17:00 America/Guayaquil',
  (select id from public.lugares where nombre = 'Salón Azul'), false, null, '[{"texto":"Otro paso"}]', null)$q$);
select pg_temp.intenta('Otro administrador no elimina una tarea en edición (R17)', $q$update public.tareas set eliminada = true where id = (select id from _m)$q$);
select pg_temp.intenta('Otro administrador no cambia los pasos de una tarea en edición (R17)', $q$update public.pasos set texto = 'Cambio' where tarea_id = (select id from _m)$q$);
select pg_temp.intenta('Otro administrador no quita responsables de una tarea en edición (R17)', $q$delete from public.tarea_responsables where tarea_id = (select id from _m)$q$);
select pg_temp.intenta('Nadie escribe la marca directo en la tabla (R17)', $q$update public.ediciones set admin_id = auth.uid() where tarea_id = (select id from _m)$q$);
select pg_temp.intenta('Nadie crea marcas directo en la tabla (R17)', $q$insert into public.ediciones (tarea_id, admin_id, hasta) select id, auth.uid(), now() + interval '1 hour' from _t limit 1$q$);
select pg_temp.intenta('Una tarea completada no se marca en edición (R16, R17)', $q$select public.tomar_edicion((select id from public.tareas where completada_por is not null limit 1))$q$);
select public.soltar_edicion((select id from _m));
insert into resultados (prueba, esperado, obtenido) select 'Soltar no quita la marca de otro administrador (S-07-2)', '1',
  count(*)::text from public.ediciones where tarea_id = (select id from _m) and admin_id = pg_temp.id_de('admin');
select pg_temp.como('admin');
select pg_temp.logra('Quien tiene la marca guarda la tarea (R17)', $q$select public.guardar_tarea((select id from _m), 'Probar los micrófonos del Salón Azul', '2026-12-14 17:00 America/Guayaquil',
  (select id from public.lugares where nombre = 'Salón Azul'), false, 'Las pilas están en la bodega.',
  '[{"texto":"Probar el micrófono inalámbrico"},{"texto":"Cambiar las pilas"}]', array[pg_temp.id_de('staff')])$q$);
select public.soltar_edicion((select id from _m));
select pg_temp.como('admin2');
insert into resultados (prueba, esperado, obtenido) select 'Al soltarla, otro administrador la toma (R17, S-07-5)', 'tomada',
  coalesce(public.tomar_edicion((select id from _m)), 'tomada');
reset role;
update public.ediciones set hasta = now() - interval '1 second' where tarea_id = (select id from _m);  -- pasaron los 90 segundos
select pg_temp.como('admin');
insert into resultados (prueba, esperado, obtenido) select 'Una marca vencida se puede tomar (S-07-1)', 'tomada',
  coalesce(public.tomar_edicion((select id from _m)), 'tomada');
reset role;
create temporary table _mp on commit drop as select id from public.pasos where tarea_id = (select id from _m) and orden = 1;
grant select on _mp to authenticated;
select pg_temp.como('staff');
insert into resultados (prueba, esperado, obtenido) select 'El staff no ve las marcas de edición', '0', count(*)::text from public.ediciones;
select pg_temp.intenta('El staff no toma marcas de edición', $q$select public.tomar_edicion((select id from _m))$q$);
select pg_temp.logra('El staff marca pasos aunque un administrador edite la tarea (S-07-3)', $q$select public.marcar_paso((select id from _mp), true)$q$);
reset role;
set local role anon;
select pg_temp.intenta('Sin sesión no se toman marcas de edición', $q$select public.tomar_edicion((select id from _m))$q$);
reset role;

-- ───────── Alta de usuarios: el perfil de administrador no lo elige quien se registra
reset role;
insert into auth.users (id, email, raw_user_meta_data, raw_app_meta_data)
  values (gen_random_uuid(), 'intruso@ejemplo.com', '{"nombre":"Intruso","perfil":"admin"}', '{}');
insert into resultados (prueba, esperado, obtenido) select 'Pedir «admin» en los datos del registro crea un perfil de staff', 'staff', perfil
  from public.perfiles where correo = 'intruso@ejemplo.com';

-- ───────── Spec 04 · Gestión de usuarios
-- crear_perfil usa la disponibilidad de app_metadata si viene en el alta. Ojo: con auth.admin.createUser no viene
-- (Supabase la agrega después), por eso la función de servidor guarda perfil y disponibilidad aparte.
insert into auth.users (id, email, raw_user_meta_data, raw_app_meta_data)
  values (gen_random_uuid(), 'nueva@ejemplo.com', '{"nombre":"Nueva"}', '{"perfil":"staff","disponible_desde":10,"disponible_hasta":20}');
insert into resultados (prueba, esperado, obtenido) select 'crear_perfil usa la disponibilidad de app_metadata si viene (R15)', '10–20',
  disponible_desde || '–' || disponible_hasta from public.perfiles where correo = 'nueva@ejemplo.com';
select pg_temp.como('staff');
select pg_temp.intenta('El staff no se cambia a administrador (R2)', $q$update public.perfiles set perfil = 'admin' where id = pg_temp.id_de('staff')$q$);
select pg_temp.intenta('El staff no cambia la disponibilidad de otro', $q$update public.perfiles set disponible_desde = 0 where id = pg_temp.id_de('staff2')$q$);
select pg_temp.como('admin');
select pg_temp.logra('El administrador edita la disponibilidad de alguien del staff (HU-05)', $q$update public.perfiles set disponible_desde = 0, disponible_hasta = 24 where id = pg_temp.id_de('staff2')$q$);
select pg_temp.intenta('El administrador no desactiva directo, sin la función de servidor (R23)', $q$update public.perfiles set activo = false where id = pg_temp.id_de('staff2')$q$);
select pg_temp.intenta('La app no llama a desactivar_usuario() (solo el servidor)', $q$select public.desactivar_usuario(pg_temp.id_de('staff2'), pg_temp.id_de('admin'))$q$);
select pg_temp.intenta('Alguien del staff con tareas abiertas no pasa a administrador (P-38)', $q$update public.perfiles set perfil = 'admin' where id = pg_temp.id_de('staff2')$q$);
select pg_temp.logra('Alguien del staff sin tareas abiertas sí pasa a administrador (R2)', $q$update public.perfiles set perfil = 'admin' where correo = 'nueva@ejemplo.com'$q$);
insert into resultados (prueba, esperado, obtenido) select 'Su perfil queda como administrador', 'admin', perfil from public.perfiles where correo = 'nueva@ejemplo.com';
reset role;
set local role service_role;
select pg_temp.intenta('El administrador no se elimina a sí mismo (A3-06)', $q$select public.desactivar_usuario(pg_temp.id_de('admin'), pg_temp.id_de('admin'))$q$);
select pg_temp.intenta('Un miembro del staff no elimina usuarios aunque llegue al servidor (R1)', $q$select public.desactivar_usuario(pg_temp.id_de('staff2'), pg_temp.id_de('staff'))$q$);
select pg_temp.intenta('No se elimina a quien ejecuta una tarea (S-04-5, R7)', $q$select public.desactivar_usuario(
  (select r.perfil_id from public.tarea_responsables r join public.tareas t on t.id = r.tarea_id
   where t.titulo = 'Guiar a los jurados al Salón Azul' limit 1), pg_temp.id_de('admin'))$q$);
select pg_temp.logra('El administrador elimina a un usuario sin tareas en ejecución (HU-06)', $q$select public.desactivar_usuario(
  (select id from public.perfiles where correo = 'intruso@ejemplo.com'), pg_temp.id_de('admin'))$q$);
reset role;
insert into resultados (prueba, esperado, obtenido) select 'El usuario eliminado queda inactivo y no se borra (R23)', 'false', activo::text
  from public.perfiles where correo = 'intruso@ejemplo.com';

-- ───────── Spec 06 · Contraseña temporal (marcar guarda la huella de la contraseña actual)
reset role;
update public.perfiles set debe_cambiar_clave = true where id in (pg_temp.id_de('staff'), pg_temp.id_de('staff2'));
select pg_temp.como('staff');
select pg_temp.intenta('El staff no se quita la marca escribiendo directo (S-06-4)', $q$update public.perfiles set debe_cambiar_clave = false where id = auth.uid()$q$);
insert into resultados (prueba, esperado, obtenido) select 'Con la marca no ve tareas (S-06-4, revisión 2)', '0', count(*)::text from public.tareas;
insert into resultados (prueba, esperado, obtenido) select 'Con la marca sí ve su propio perfil', '1', count(*)::text from public.perfiles where id = auth.uid();
insert into resultados (prueba, esperado, obtenido) select 'clave_cambiada() no quita la marca si la contraseña sigue igual', 'false', public.clave_cambiada()::text;
reset role;
update auth.users set encrypted_password = 'huella-de-prueba-distinta' where id = pg_temp.id_de('staff');
select pg_temp.como('staff');
insert into resultados (prueba, esperado, obtenido) select 'clave_cambiada() quita la marca cuando la contraseña cambió', 'true', public.clave_cambiada()::text;
reset role;
insert into resultados (prueba, esperado, obtenido) select 'clave_cambiada() solo quita la marca propia', 'Ana: false · Luis: true',
  'Ana: ' || (select debe_cambiar_clave from public.perfiles where id = pg_temp.id_de('staff'))::text ||
  ' · Luis: ' || (select debe_cambiar_clave from public.perfiles where id = pg_temp.id_de('staff2'))::text;
select pg_temp.como('admin');
select pg_temp.intenta('El administrador no cambia la marca de otro directo (S-06-4)', $q$update public.perfiles set debe_cambiar_clave = false where id = pg_temp.id_de('staff2')$q$);
reset role;
set local role anon;
select pg_temp.intenta('Sin sesión no se llama a clave_cambiada()', $q$select public.clave_cambiada()$q$);
reset role;

-- ───────── Usuario desactivado
update public.perfiles set activo = false where id = pg_temp.id_de('staff2');
select pg_temp.como('staff2');
insert into resultados (prueba, esperado, obtenido) select 'Un usuario desactivado no ve tareas', '0', count(*)::text from public.tareas;
select pg_temp.intenta('Un usuario desactivado no marca pasos', $q$select public.marcar_paso((select id from _p where titulo = 'Revisar sonido y proyector' limit 1), true)$q$);

-- ───────── Sin sesión
reset role;
select set_config('request.jwt.claims', '', true);
set local role anon;
insert into resultados (prueba, esperado, obtenido) select 'Sin sesión no se ve ninguna tarea', '0', count(*)::text from public.tareas;
reset role;

select n, case when obtenido = esperado or (esperado = 'bloqueado' and obtenido like 'bloqueado%') then 'ok' else 'FALLA' end as estado,
  prueba, esperado, obtenido
from resultados order by n;
rollback;
