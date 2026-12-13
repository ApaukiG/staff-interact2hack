-- Spec 03 · Esquema, seguridad (RLS) y funciones de la herramienta de staff del Interact2Hack.
-- Fuente de las reglas: docs/prd/PRD.md (R1–R31).

create extension if not exists unaccent with schema extensions;

-- ─────────────────────────────────────────────────────────── Tablas

-- R2: un perfil por usuario de Auth; R23: un usuario eliminado queda inactivo.
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null check (length(btrim(nombre)) > 0),
  correo text not null unique,
  telefono text not null default '',
  perfil text not null default 'staff' check (perfil in ('admin', 'staff')),
  disponible_desde smallint not null default 0 check (disponible_desde between 0 and 23),
  disponible_hasta smallint not null default 24 check (disponible_hasta between 1 and 24),
  activo boolean not null default true,
  creado_en timestamptz not null default now(),
  check (disponible_hasta > disponible_desde)
);

-- R31: nombre comparado sin mayúsculas, tildes ni espacios de más.
create function public.normalizar_lugar(t text) returns text
language sql immutable set search_path = '' as $$
  select lower(extensions.unaccent('extensions.unaccent'::regdictionary, regexp_replace(btrim(t), '\s+', ' ', 'g')))
$$;

create table public.lugares (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (length(btrim(nombre)) > 0),
  creado_en timestamptz not null default now()
);
create unique index lugares_nombre_unico on public.lugares (public.normalizar_lugar(nombre));

create table public.tareas (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (length(btrim(titulo)) > 0),
  vence timestamptz not null,
  lugar_id uuid not null references public.lugares (id),
  urgente boolean not null default false,
  observaciones_admin text,            -- R30
  observaciones text,                  -- R22 (del staff al completar)
  iniciada_en timestamptz,             -- R6
  completada_por uuid references public.perfiles (id),  -- R24
  completada_en timestamptz,
  eliminada boolean not null default false,             -- R21
  creada_por uuid references public.perfiles (id) default auth.uid(),
  creada_en timestamptz not null default now()
);

create table public.pasos (
  id uuid primary key default gen_random_uuid(),
  tarea_id uuid not null references public.tareas (id) on delete cascade,
  orden smallint not null,
  texto text not null check (length(btrim(texto)) > 0),
  hecho boolean not null default false
);
create index pasos_tarea on public.pasos (tarea_id, orden);

create table public.tarea_responsables (
  tarea_id uuid not null references public.tareas (id) on delete cascade,
  perfil_id uuid not null references public.perfiles (id),
  primary key (tarea_id, perfil_id)
);
create index responsables_perfil on public.tarea_responsables (perfil_id);

-- ─────────────────────────────────────────────────────────── Funciones de apoyo (security definer: leen sin pasar por RLS)

create function public.es_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfiles where id = auth.uid() and perfil = 'admin' and activo)
$$;

create function public.es_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfiles where id = auth.uid() and perfil = 'staff' and activo)
$$;

-- R14, R18, R27: el administrador ve todas; el staff, las suyas y las urgentes, nunca las eliminadas.
create function public.puede_ver_tarea(t uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.es_admin() or (
    public.es_staff() and exists (
      select 1 from public.tareas ta
      where ta.id = t and not ta.eliminada and (
        ta.urgente or exists (select 1 from public.tarea_responsables r where r.tarea_id = ta.id and r.perfil_id = auth.uid())
      )
    )
  )
$$;

-- R7, R16, R21, R25: se edita si no está completada ni eliminada, y no está en ejecución salvo que ya venció.
create function public.tarea_editable(t uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.tareas
    where id = t and completada_por is null and not eliminada and (iniciada_en is null or vence <= now())
  )
$$;

-- El staff ve el perfil de sus compañeros de tarea y de quien completó una tarea que puede ver (contactos, R24).
create function public.puede_ver_perfil(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.es_admin() or p = auth.uid() or (
    public.es_staff() and exists (
      select 1 from public.tarea_responsables r
      join public.tareas ta on ta.id = r.tarea_id
      where r.perfil_id = p and public.puede_ver_tarea(ta.id)
    )
  ) or (
    public.es_staff() and exists (
      select 1 from public.tareas ta where ta.completada_por = p and public.puede_ver_tarea(ta.id)
    )
  )
$$;

-- ─────────────────────────────────────────────────────────── Reglas protegidas por la base de datos

-- Solo las funciones marcar_paso() y finalizar_tarea() cambian el avance y el cierre de una tarea.
create function public.proteger_columnas_tarea() returns trigger
language plpgsql set search_path = '' as $$
begin
  if coalesce(current_setting('app.desde_funcion', true), '') <> 'si' then
    new.iniciada_en := old.iniciada_en;
    new.completada_por := old.completada_por;
    new.completada_en := old.completada_en;
    new.observaciones := old.observaciones;
    new.creada_por := old.creada_por;
  end if;
  return new;
end $$;
create trigger proteger_columnas before update on public.tareas
  for each row execute function public.proteger_columnas_tarea();

create function public.proteger_insercion_tarea() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.iniciada_en := null; new.completada_por := null; new.completada_en := null;
  new.observaciones := null; new.eliminada := false; new.creada_por := auth.uid();
  return new;
end $$;
create trigger proteger_insercion before insert on public.tareas
  for each row execute function public.proteger_insercion_tarea();

-- R15: solo se asigna staff activo y disponible a la hora de vencimiento (hora de Ecuador).
create function public.validar_responsable() returns trigger
language plpgsql security definer set search_path = '' as $$
declare h int; p public.perfiles;
begin
  select * into p from public.perfiles where id = new.perfil_id;
  if p is null or p.perfil <> 'staff' or not p.activo then
    raise exception 'Solo se asigna a miembros del staff activos.' using errcode = 'P0001';
  end if;
  select extract(hour from vence at time zone 'America/Guayaquil') into h from public.tareas where id = new.tarea_id;
  if h < p.disponible_desde or h >= p.disponible_hasta then
    raise exception '% no está disponible a esa hora.', p.nombre using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger validar_responsable before insert on public.tarea_responsables
  for each row execute function public.validar_responsable();

-- Al registrarse un usuario en Auth se crea su perfil de staff (R1: solo el administrador crea usuarios).
create function public.crear_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfiles (id, nombre, correo, telefono, perfil)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'nombre'), ''), split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'telefono', ''),
    case when new.raw_user_meta_data ->> 'perfil' = 'admin' then 'admin' else 'staff' end
  );
  return new;
end $$;
create trigger crear_perfil after insert on auth.users
  for each row execute function public.crear_perfil();

-- ─────────────────────────────────────────────────────────── Acciones del staff

-- R6: el primer paso marcado inicia la ejecución y no se revierte.
create function public.marcar_paso(p_paso uuid, p_hecho boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.tareas;
begin
  if not public.es_staff() then raise exception 'Solo el staff ejecuta tareas.' using errcode = '42501'; end if;
  select ta.* into t from public.tareas ta join public.pasos pa on pa.tarea_id = ta.id where pa.id = p_paso for update of ta;
  if t is null or not public.puede_ver_tarea(t.id) then raise exception 'Esta tarea no está asignada a ti.' using errcode = '42501'; end if;
  if t.completada_por is not null then raise exception 'La tarea ya está completada.' using errcode = 'P0001'; end if;
  perform set_config('app.desde_funcion', 'si', true);
  update public.pasos set hecho = p_hecho where id = p_paso;
  if p_hecho and t.iniciada_en is null then
    update public.tareas set iniciada_en = now() where id = t.id;
  end if;
  perform set_config('app.desde_funcion', '', true);
end $$;

-- R8, R9 (la doble confirmación es de la interfaz), R10, R22, R24, R28.
create function public.finalizar_tarea(p_tarea uuid, p_observaciones text) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.tareas;
begin
  if not public.es_staff() then raise exception 'Solo el staff ejecuta tareas.' using errcode = '42501'; end if;
  select * into t from public.tareas where id = p_tarea for update;
  if t is null or not public.puede_ver_tarea(t.id) then raise exception 'Esta tarea no está asignada a ti.' using errcode = '42501'; end if;
  if t.completada_por is not null then raise exception 'Otra persona ya completó esta tarea.' using errcode = 'P0001'; end if;
  if exists (select 1 from public.pasos where tarea_id = p_tarea and not hecho) then
    raise exception 'Faltan pasos del checklist.' using errcode = 'P0001';
  end if;
  perform set_config('app.desde_funcion', 'si', true);
  update public.tareas
    set completada_por = auth.uid(), completada_en = now(), observaciones = nullif(btrim(p_observaciones), ''),
        iniciada_en = coalesce(iniciada_en, now())
    where id = p_tarea;
  perform set_config('app.desde_funcion', '', true);
end $$;

-- ─────────────────────────────────────────────────────────── Acción del administrador (con RLS: security invoker)

-- Guarda una tarea con sus pasos y responsables de una vez. Los pasos existentes conservan su avance (R25).
create function public.guardar_tarea(
  p_id uuid, p_titulo text, p_vence timestamptz, p_lugar uuid, p_urgente boolean,
  p_observaciones_admin text, p_pasos jsonb, p_responsables uuid[]
) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare v_id uuid := p_id; paso jsonb; i int := 0;
begin
  if not public.es_admin() then raise exception 'Solo el administrador gestiona tareas.' using errcode = '42501'; end if;
  if v_id is null then
    insert into public.tareas (titulo, vence, lugar_id, urgente, observaciones_admin)
    values (btrim(p_titulo), p_vence, p_lugar, p_urgente, nullif(btrim(p_observaciones_admin), ''))
    returning id into v_id;
  else
    if not public.tarea_editable(v_id) then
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
      update public.pasos set texto = btrim(paso ->> 'texto'), orden = i where id = (paso ->> 'id')::uuid;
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

-- ─────────────────────────────────────────────────────────── RLS

alter table public.perfiles enable row level security;
alter table public.lugares enable row level security;
alter table public.tareas enable row level security;
alter table public.pasos enable row level security;
alter table public.tarea_responsables enable row level security;

create policy "perfiles: lectura" on public.perfiles for select to authenticated using (public.puede_ver_perfil(id));
create policy "perfiles: el administrador actualiza" on public.perfiles for update to authenticated
  using (public.es_admin()) with check (public.es_admin());

create policy "lugares: lectura" on public.lugares for select to authenticated using (public.es_admin() or public.es_staff());
create policy "lugares: el administrador agrega" on public.lugares for insert to authenticated with check (public.es_admin());
create policy "lugares: el administrador renombra" on public.lugares for update to authenticated
  using (public.es_admin()) with check (public.es_admin());

create policy "tareas: lectura" on public.tareas for select to authenticated using (public.puede_ver_tarea(id));
create policy "tareas: el administrador crea" on public.tareas for insert to authenticated with check (public.es_admin());
create policy "tareas: el administrador edita las editables" on public.tareas for update to authenticated
  using (public.es_admin() and completada_por is null and not eliminada and (iniciada_en is null or vence <= now()))
  with check (public.es_admin());
-- No hay política de delete: eliminar es lógico (R21).

create policy "pasos: lectura" on public.pasos for select to authenticated using (public.puede_ver_tarea(tarea_id));
create policy "pasos: el administrador agrega" on public.pasos for insert to authenticated
  with check (public.es_admin() and public.tarea_editable(tarea_id));
create policy "pasos: el administrador edita" on public.pasos for update to authenticated
  using (public.es_admin() and public.tarea_editable(tarea_id)) with check (public.es_admin());
create policy "pasos: el administrador quita" on public.pasos for delete to authenticated
  using (public.es_admin() and public.tarea_editable(tarea_id));

create policy "responsables: lectura" on public.tarea_responsables for select to authenticated using (public.puede_ver_tarea(tarea_id));
create policy "responsables: el administrador asigna" on public.tarea_responsables for insert to authenticated
  with check (public.es_admin() and public.tarea_editable(tarea_id));
create policy "responsables: el administrador quita" on public.tarea_responsables for delete to authenticated
  using (public.es_admin() and public.tarea_editable(tarea_id));

-- Nadie sin sesión llama a las funciones.
revoke execute on all functions in schema public from public, anon;
grant execute on function public.marcar_paso(uuid, boolean), public.finalizar_tarea(uuid, text),
  public.guardar_tarea(uuid, text, timestamptz, uuid, boolean, text, jsonb, uuid[]),
  public.es_admin(), public.es_staff(), public.puede_ver_tarea(uuid), public.tarea_editable(uuid),
  public.puede_ver_perfil(uuid), public.normalizar_lugar(text) to authenticated;

-- ─────────────────────────────────────────────────────────── Tiempo real y datos iniciales

alter publication supabase_realtime add table public.tareas, public.pasos, public.tarea_responsables, public.lugares;

-- P-26: lista precargada de lugares.
insert into public.lugares (nombre) values
  ('Casa Blanca'), ('Salón Azul'), ('Da Vinci'), ('Teatro Calderón de la Barca'), ('Teatro Shakespeare');
