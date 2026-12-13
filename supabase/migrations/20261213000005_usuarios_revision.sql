-- Spec 04 · Revisión adversarial: hallazgos 1, 3 y 5 (docs/specs/04-usuarios.md §7).
-- Nota (hallazgo 6): la fuente de verdad del perfil es public.perfiles.perfil. app_metadata.perfil solo se lee
-- al crear la cuenta (crear_perfil) y no se actualiza al editar; ninguna política ni la app lo leen después.

-- ─────────────────────────────────────────────────────────── Hallazgo 3: alta en un solo paso

-- La disponibilidad llega en app_metadata junto con el perfil, así el perfil nace completo en la misma
-- transacción que la cuenta. Si falta (usuarios creados en el panel de Supabase), queda todo el día como antes.
create or replace function privado.crear_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfiles (id, nombre, correo, telefono, perfil, disponible_desde, disponible_hasta)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'nombre'), ''), split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'telefono', ''),
    case when new.raw_app_meta_data ->> 'perfil' = 'admin' then 'admin' else 'staff' end,
    coalesce((new.raw_app_meta_data ->> 'disponible_desde')::smallint, 0),
    coalesce((new.raw_app_meta_data ->> 'disponible_hasta')::smallint, 24)
  );
  return new;
end $$;

-- ─────────────────────────────────────────────────────────── Hallazgos 1 y 5: eliminar sin carreras

create or replace function public.desactivar_usuario(p_usuario uuid, p_admin uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u public.perfiles; en_ejecucion text;
begin
  -- Hallazgo 5: se bloquea también la fila de quien elimina. Si dos administradores se eliminan entre sí
  -- a la vez, Postgres detecta el bloqueo mutuo y aborta uno: siempre queda alguien que administre (A3-06).
  perform 1 from public.perfiles where id = p_admin and perfil = 'admin' and activo for share;
  if not found then
    raise exception 'Solo un administrador puede eliminar usuarios.' using errcode = 'P0001';
  end if;
  if p_usuario = p_admin then
    raise exception 'No puedes eliminarte a ti mismo.' using errcode = 'P0001';
  end if;
  select * into u from public.perfiles where id = p_usuario for update;
  if u is null or not u.activo then
    raise exception 'Ese usuario no existe o ya fue eliminado.' using errcode = 'P0001';
  end if;

  -- Hallazgo 1: se bloquean sus tareas abiertas antes de revisarlas. Si en ese instante marca su primer paso,
  -- marcar_paso() espera, o esta revisión ya ve la tarea iniciada; nunca se le quita de una tarea en ejecución.
  perform 1 from public.tareas t join public.tarea_responsables r on r.tarea_id = t.id
    where r.perfil_id = p_usuario and t.completada_por is null and not t.eliminada
    for update of t;

  -- S-04-5, R7: no se elimina a quien ejecuta una tarea.
  select t.titulo into en_ejecucion
    from public.tarea_responsables r join public.tareas t on t.id = r.tarea_id
    where r.perfil_id = p_usuario and t.iniciada_en is not null and t.completada_por is null and not t.eliminada
    limit 1;
  if en_ejecucion is not null then
    raise exception '% está ejecutando «%». Espera a que termine antes de eliminar su usuario.', u.nombre, en_ejecucion using errcode = 'P0001';
  end if;

  -- S-04-5, R4: se le quita solo de tareas que no han empezado; las que quedan sin nadie pasan a «No asignada».
  with quitadas as (
    delete from public.tarea_responsables r using public.tareas t
    where r.tarea_id = t.id and r.perfil_id = p_usuario
      and t.completada_por is null and not t.eliminada and t.iniciada_en is null
    returning r.tarea_id
  )
  update public.tareas set titulo = titulo where id in (select tarea_id from quitadas);

  -- R23: no se borra; su nombre se conserva en las tareas que completó.
  update public.perfiles set activo = false where id = p_usuario;
end $$;

revoke execute on function public.desactivar_usuario(uuid, uuid) from public, anon, authenticated;
grant execute on function public.desactivar_usuario(uuid, uuid) to service_role;
