-- Spec 03 · Las funciones de apoyo y de los triggers pasan a un esquema que la API no expone.
-- Solo marcar_paso(), finalizar_tarea() y guardar_tarea() quedan en public, porque la app las llama.

create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated;

alter function public.es_admin() set schema privado;
alter function public.es_staff() set schema privado;
alter function public.puede_ver_tarea(uuid) set schema privado;
alter function public.tarea_editable(uuid) set schema privado;
alter function public.puede_ver_perfil(uuid) set schema privado;
alter function public.proteger_columnas_tarea() set schema privado;
alter function public.proteger_insercion_tarea() set schema privado;
alter function public.validar_responsable() set schema privado;
alter function public.crear_perfil() set schema privado;

-- Los cuerpos que llaman a otras funciones por nombre se rehacen con el esquema nuevo.
create or replace function privado.puede_ver_tarea(t uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select privado.es_admin() or (
    privado.es_staff() and exists (
      select 1 from public.tareas ta
      where ta.id = t and not ta.eliminada and (
        ta.urgente or exists (select 1 from public.tarea_responsables r where r.tarea_id = ta.id and r.perfil_id = auth.uid())
      )
    )
  )
$$;

create or replace function privado.puede_ver_perfil(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select privado.es_admin() or p = auth.uid() or (
    privado.es_staff() and exists (
      select 1 from public.tarea_responsables r
      where r.perfil_id = p and privado.puede_ver_tarea(r.tarea_id)
    )
  ) or (
    privado.es_staff() and exists (
      select 1 from public.tareas ta where ta.completada_por = p and privado.puede_ver_tarea(ta.id)
    )
  )
$$;

create or replace function public.marcar_paso(p_paso uuid, p_hecho boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.tareas;
begin
  if not privado.es_staff() then raise exception 'Solo el staff ejecuta tareas.' using errcode = '42501'; end if;
  select ta.* into t from public.tareas ta join public.pasos pa on pa.tarea_id = ta.id where pa.id = p_paso for update of ta;
  if t is null or not privado.puede_ver_tarea(t.id) then raise exception 'Esta tarea no está asignada a ti.' using errcode = '42501'; end if;
  if t.completada_por is not null then raise exception 'La tarea ya está completada.' using errcode = 'P0001'; end if;
  perform set_config('app.desde_funcion', 'si', true);
  update public.pasos set hecho = p_hecho where id = p_paso;
  if p_hecho and t.iniciada_en is null then
    update public.tareas set iniciada_en = now() where id = t.id;  -- R6
  end if;
  perform set_config('app.desde_funcion', '', true);
end $$;

create or replace function public.finalizar_tarea(p_tarea uuid, p_observaciones text) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.tareas;
begin
  if not privado.es_staff() then raise exception 'Solo el staff ejecuta tareas.' using errcode = '42501'; end if;
  select * into t from public.tareas where id = p_tarea for update;
  if t is null or not privado.puede_ver_tarea(t.id) then raise exception 'Esta tarea no está asignada a ti.' using errcode = '42501'; end if;
  if t.completada_por is not null then raise exception 'Otra persona ya completó esta tarea.' using errcode = 'P0001'; end if;  -- R10, R28
  if exists (select 1 from public.pasos where tarea_id = p_tarea and not hecho) then
    raise exception 'Faltan pasos del checklist.' using errcode = 'P0001';  -- R8
  end if;
  perform set_config('app.desde_funcion', 'si', true);
  update public.tareas
    set completada_por = auth.uid(), completada_en = now(), observaciones = nullif(btrim(p_observaciones), ''),  -- R22, R24
        iniciada_en = coalesce(iniciada_en, now())
    where id = p_tarea;
  perform set_config('app.desde_funcion', '', true);
end $$;

create or replace function public.guardar_tarea(
  p_id uuid, p_titulo text, p_vence timestamptz, p_lugar uuid, p_urgente boolean,
  p_observaciones_admin text, p_pasos jsonb, p_responsables uuid[]
) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare v_id uuid := p_id; paso jsonb; i int := 0;
begin
  if not privado.es_admin() then raise exception 'Solo el administrador gestiona tareas.' using errcode = '42501'; end if;
  if v_id is null then
    insert into public.tareas (titulo, vence, lugar_id, urgente, observaciones_admin)
    values (btrim(p_titulo), p_vence, p_lugar, p_urgente, nullif(btrim(p_observaciones_admin), ''))
    returning id into v_id;
  else
    if not privado.tarea_editable(v_id) then  -- R7, R16
      raise exception 'Esta tarea está en ejecución o completada y no se puede editar.' using errcode = 'P0001';
    end if;
    update public.tareas set titulo = btrim(p_titulo), vence = p_vence, lugar_id = p_lugar, urgente = p_urgente,
      observaciones_admin = nullif(btrim(p_observaciones_admin), '')
    where id = v_id;
  end if;

  delete from public.pasos where tarea_id = v_id
    and id not in (select (e ->> 'id')::uuid from jsonb_array_elements(p_pasos) e where e ->> 'id' is not null);
  for paso in select * from jsonb_array_elements(p_pasos) loop
    i := i + 1;
    if paso ->> 'id' is not null and exists (select 1 from public.pasos where id = (paso ->> 'id')::uuid and tarea_id = v_id) then
      update public.pasos set texto = btrim(paso ->> 'texto'), orden = i where id = (paso ->> 'id')::uuid;  -- R25: conserva el avance
    else
      insert into public.pasos (tarea_id, orden, texto) values (v_id, i, btrim(paso ->> 'texto'));
    end if;
  end loop;

  delete from public.tarea_responsables where tarea_id = v_id and perfil_id <> all (coalesce(p_responsables, '{}'));
  insert into public.tarea_responsables (tarea_id, perfil_id)
    select v_id, r from unnest(coalesce(p_responsables, '{}')) r
    on conflict do nothing;
  return v_id;
end $$;

-- Permisos: las de apoyo las usa RLS (authenticated); las de triggers no las llama nadie.
revoke execute on all functions in schema privado from public, anon, authenticated;
grant execute on function privado.es_admin(), privado.es_staff(), privado.puede_ver_tarea(uuid),
  privado.tarea_editable(uuid), privado.puede_ver_perfil(uuid) to authenticated;
revoke execute on function public.marcar_paso(uuid, boolean), public.finalizar_tarea(uuid, text),
  public.guardar_tarea(uuid, text, timestamptz, uuid, boolean, text, jsonb, uuid[]), public.normalizar_lugar(text) from public, anon;
grant execute on function public.marcar_paso(uuid, boolean), public.finalizar_tarea(uuid, text),
  public.guardar_tarea(uuid, text, timestamptz, uuid, boolean, text, jsonb, uuid[]), public.normalizar_lugar(text) to authenticated;
