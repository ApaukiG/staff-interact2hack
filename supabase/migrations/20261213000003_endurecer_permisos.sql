-- Spec 03 · Revisión adversarial: se cierran los caminos para saltarse reglas por la API.
-- Hallazgos 1, 2, 3, 4, 9, 10 y 13 de la revisión (docs/specs/03-supabase.md §7).

-- ─────────────────────────────────────────────────────────── Estados de una tarea para el administrador

-- Editable por completo: no ha empezado, no está completada ni eliminada (R7, R16, R21).
create or replace function privado.tarea_editable(t uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.tareas
    where id = t and completada_por is null and not eliminada and iniciada_en is null
  )
$$;

-- Reasignable: editable, o vencida aunque haya empezado (R25: se cambian vencimiento y responsables).
create function privado.tarea_reasignable(t uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.tareas
    where id = t and completada_por is null and not eliminada and (iniciada_en is null or vence <= now())
  )
$$;

-- ─────────────────────────────────────────────────────────── Tareas: columnas protegidas y R7 en vencidas

create or replace function privado.proteger_columnas_tarea() returns trigger
language plpgsql set search_path = '' as $$
begin
  if coalesce(current_setting('app.desde_funcion', true), '') <> 'si' then
    new.id := old.id;
    new.iniciada_en := old.iniciada_en;
    new.completada_por := old.completada_por;
    new.completada_en := old.completada_en;
    new.observaciones := old.observaciones;
    new.creada_por := old.creada_por;
    new.creada_en := old.creada_en;
    -- R7, R25: una tarea que ya empezó solo cambia su vencimiento (y sus responsables, en otra tabla).
    if old.iniciada_en is not null and
       (new.titulo, new.lugar_id, new.urgente, new.observaciones_admin, new.eliminada)
         is distinct from (old.titulo, old.lugar_id, old.urgente, old.observaciones_admin, old.eliminada) then
      raise exception 'Esta tarea ya empezó: solo se puede cambiar su vencimiento y sus responsables.' using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;

-- R15 también al cambiar el vencimiento: los responsables que quedan deben estar disponibles a la hora nueva.
create function privado.revalidar_responsables() returns trigger
language plpgsql security definer set search_path = '' as $$
declare h int; nombre text;
begin
  h := extract(hour from new.vence at time zone 'America/Guayaquil');
  select p.nombre into nombre
    from public.tarea_responsables r join public.perfiles p on p.id = r.perfil_id
    where r.tarea_id = new.id and (h < p.disponible_desde or h >= p.disponible_hasta)
    limit 1;
  if nombre is not null then
    raise exception '% no está disponible a esa hora.', nombre using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger revalidar_responsables after update of vence on public.tareas
  for each row when (new.vence is distinct from old.vence) execute function privado.revalidar_responsables();

-- Permisos por columna: lo que no está aquí solo lo cambian las funciones.
revoke insert, update on public.tareas from anon, authenticated;
grant insert (titulo, vence, lugar_id, urgente, observaciones_admin) on public.tareas to authenticated;
grant update (titulo, vence, lugar_id, urgente, observaciones_admin, eliminada) on public.tareas to authenticated;

-- ─────────────────────────────────────────────────────────── Pasos: el avance solo lo cambia el staff (R6, R25)

drop policy "pasos: el administrador agrega" on public.pasos;
create policy "pasos: el administrador agrega" on public.pasos for insert to authenticated
  with check (privado.es_admin() and privado.tarea_editable(tarea_id));
drop policy "pasos: el administrador edita" on public.pasos;
create policy "pasos: el administrador edita" on public.pasos for update to authenticated
  using (privado.es_admin() and privado.tarea_editable(tarea_id))
  with check (privado.es_admin() and privado.tarea_editable(tarea_id));
revoke insert, update on public.pasos from anon, authenticated;
grant insert (tarea_id, orden, texto) on public.pasos to authenticated;
grant update (orden, texto) on public.pasos to authenticated;

-- ─────────────────────────────────────────────────────────── Responsables: también en vencidas que empezaron (R25)

drop policy "responsables: el administrador asigna" on public.tarea_responsables;
create policy "responsables: el administrador asigna" on public.tarea_responsables for insert to authenticated
  with check (privado.es_admin() and privado.tarea_reasignable(tarea_id));
drop policy "responsables: el administrador quita" on public.tarea_responsables;
create policy "responsables: el administrador quita" on public.tarea_responsables for delete to authenticated
  using (privado.es_admin() and privado.tarea_reasignable(tarea_id));

-- Realtime no aplica RLS a los delete: no se publica quién estaba asignado a qué.
-- Los cambios de responsables siempre van con un cambio en tareas (guardar_tarea), que sí se publica.
alter publication supabase_realtime drop table public.tarea_responsables;

-- ─────────────────────────────────────────────────────────── Perfiles

-- El perfil de administrador solo sale de app_metadata, que solo escribe el servidor (service_role).
create or replace function privado.crear_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfiles (id, nombre, correo, telefono, perfil)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'nombre'), ''), split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'telefono', ''),
    case when new.raw_app_meta_data ->> 'perfil' = 'admin' then 'admin' else 'staff' end
  );
  return new;
end $$;

-- El administrador no se quita su propio perfil ni se desactiva: siempre queda alguien que administre.
create function privado.proteger_perfil() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.id = auth.uid() and (new.perfil <> old.perfil or not new.activo) then
    raise exception 'No puedes quitarte el perfil de administrador ni desactivarte a ti mismo.' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger proteger_perfil before update on public.perfiles
  for each row execute function privado.proteger_perfil();

revoke update on public.perfiles from anon, authenticated;
grant update (nombre, telefono, perfil, disponible_desde, disponible_hasta, activo) on public.perfiles to authenticated;

-- ─────────────────────────────────────────────────────────── Funciones del staff y del administrador

create or replace function public.marcar_paso(p_paso uuid, p_hecho boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.tareas;
begin
  if not privado.es_staff() then raise exception 'Solo el staff ejecuta tareas.' using errcode = 'P0001'; end if;
  select ta.* into t from public.tareas ta join public.pasos pa on pa.tarea_id = ta.id where pa.id = p_paso for update of ta;
  if not found then raise exception 'Ese paso ya no existe. Vuelve a abrir la tarea.' using errcode = 'P0001'; end if;
  if not privado.puede_ver_tarea(t.id) then raise exception 'Esta tarea no está asignada a ti.' using errcode = 'P0001'; end if;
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
  if not privado.es_staff() then raise exception 'Solo el staff ejecuta tareas.' using errcode = 'P0001'; end if;
  select * into t from public.tareas where id = p_tarea for update;
  if not found or not privado.puede_ver_tarea(t.id) then raise exception 'Esta tarea no está asignada a ti.' using errcode = 'P0001'; end if;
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

-- Security definer con todas las comprobaciones dentro: bloquea la fila antes de decidir (sin carreras con el staff).
create or replace function public.guardar_tarea(
  p_id uuid, p_titulo text, p_vence timestamptz, p_lugar uuid, p_urgente boolean,
  p_observaciones_admin text, p_pasos jsonb, p_responsables uuid[]
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid := p_id; t public.tareas; v_completa boolean; paso jsonb; i int := 0;
begin
  if not privado.es_admin() then raise exception 'Solo el administrador gestiona tareas.' using errcode = 'P0001'; end if;

  if v_id is null then
    v_completa := true;
    insert into public.tareas (titulo, vence, lugar_id, urgente, observaciones_admin)
    values (btrim(p_titulo), p_vence, p_lugar, p_urgente, nullif(btrim(p_observaciones_admin), ''))
    returning id into v_id;
  else
    select * into t from public.tareas where id = v_id for update;
    if not found or t.eliminada then raise exception 'Esa tarea ya no existe.' using errcode = 'P0001'; end if;
    if t.completada_por is not null then raise exception 'Esta tarea está completada y no se puede editar.' using errcode = 'P0001'; end if;  -- R16
    v_completa := t.iniciada_en is null;
    if not v_completa and t.vence > now() then
      raise exception 'Esta tarea está en ejecución y no se puede editar.' using errcode = 'P0001';  -- R7
    end if;
    -- Primero salen los responsables que ya no van, para que R15 se revise con los que quedan.
    delete from public.tarea_responsables where tarea_id = v_id and perfil_id <> all (coalesce(p_responsables, '{}'));
    if v_completa then
      update public.tareas set titulo = btrim(p_titulo), vence = p_vence, lugar_id = p_lugar, urgente = p_urgente,
        observaciones_admin = nullif(btrim(p_observaciones_admin), '')
      where id = v_id;
    else
      update public.tareas set vence = p_vence where id = v_id;  -- R25: solo vencimiento y responsables
    end if;
  end if;

  if v_completa then
    if not exists (select 1 from jsonb_array_elements(coalesce(p_pasos, '[]')) e where length(btrim(e ->> 'texto')) > 0) then
      raise exception 'Agrega al menos un paso al checklist.' using errcode = 'P0001';  -- R8 necesita pasos
    end if;
    delete from public.pasos where tarea_id = v_id
      and id not in (select (e ->> 'id')::uuid from jsonb_array_elements(p_pasos) e
                     where e ->> 'id' is not null and length(btrim(coalesce(e ->> 'texto', ''))) > 0);
    for paso in select * from jsonb_array_elements(p_pasos) loop
      continue when length(btrim(coalesce(paso ->> 'texto', ''))) = 0;  -- los pasos vacíos no se guardan
      i := i + 1;
      if paso ->> 'id' is not null and exists (select 1 from public.pasos where id = (paso ->> 'id')::uuid and tarea_id = v_id) then
        update public.pasos set texto = btrim(paso ->> 'texto'), orden = i where id = (paso ->> 'id')::uuid;
      else
        insert into public.pasos (tarea_id, orden, texto) values (v_id, i, btrim(paso ->> 'texto'));
      end if;
    end loop;
  end if;

  insert into public.tarea_responsables (tarea_id, perfil_id)
    select v_id, r from unnest(coalesce(p_responsables, '{}')) r
    on conflict do nothing;
  return v_id;
end $$;

-- ─────────────────────────────────────────────────────────── Permisos de las funciones nuevas

revoke execute on all functions in schema privado from public, anon, authenticated;
grant execute on function privado.es_admin(), privado.es_staff(), privado.puede_ver_tarea(uuid),
  privado.tarea_editable(uuid), privado.tarea_reasignable(uuid), privado.puede_ver_perfil(uuid) to authenticated;
revoke execute on function public.guardar_tarea(uuid, text, timestamptz, uuid, boolean, text, jsonb, uuid[]) from public, anon;
grant execute on function public.guardar_tarea(uuid, text, timestamptz, uuid, boolean, text, jsonb, uuid[]) to authenticated;
