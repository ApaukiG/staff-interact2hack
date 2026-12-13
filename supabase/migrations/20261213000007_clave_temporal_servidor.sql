-- Spec 06 · Revisión adversarial, hallazgo 2: el cambio obligatorio de la contraseña temporal (S-06-4)
-- deja de depender solo de la interfaz.

-- ─────────────────────────────────────────────────────────── Sin datos hasta cambiarla

-- Quien tiene la marca no es admin ni staff para RLS ni para las funciones: no lee ni escribe tareas,
-- pasos, lugares ni perfiles ajenos por la API. Su propio perfil sigue visible (puede_ver_perfil: p = auth.uid()),
-- que es lo que la app necesita para mostrarle «Crea tu contraseña».
create or replace function privado.es_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfiles where id = auth.uid() and perfil = 'admin' and activo and not debe_cambiar_clave)
$$;

create or replace function privado.es_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfiles where id = auth.uid() and perfil = 'staff' and activo and not debe_cambiar_clave)
$$;

-- ─────────────────────────────────────────────────────────── La marca solo se quita si la contraseña cambió

-- Huella (el hash que ya guarda Supabase Auth) de la contraseña temporal al momento de marcar.
-- Vive en el esquema privado: la API no la expone.
create table privado.claves_temporales (
  perfil_id uuid primary key references public.perfiles (id) on delete cascade,
  huella text not null,
  marcada_en timestamptz not null default now()
);
revoke all on privado.claves_temporales from public, anon, authenticated;

create function privado.guardar_huella_temporal() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.debe_cambiar_clave and not coalesce(old.debe_cambiar_clave, false) then
    insert into privado.claves_temporales (perfil_id, huella)
      select new.id, coalesce(u.encrypted_password, '') from auth.users u where u.id = new.id
    on conflict (perfil_id) do update set huella = excluded.huella, marcada_en = now();
  end if;
  return new;
end $$;

create trigger guardar_huella_temporal after insert or update of debe_cambiar_clave on public.perfiles
  for each row execute function privado.guardar_huella_temporal();

-- Devuelve true si el usuario ya no tiene la marca. Si la contraseña sigue siendo la temporal, no la quita
-- y devuelve false: llamarla sin cambiar la contraseña ya no sirve para saltarse el paso.
drop function public.clave_cambiada();
create function public.clave_cambiada() returns boolean
language plpgsql security definer set search_path = '' as $$
declare huella_temporal text; actual text;
begin
  if auth.uid() is null then
    raise exception 'Inicia sesión de nuevo.' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.perfiles where id = auth.uid() and debe_cambiar_clave) then
    return true;
  end if;
  select huella into huella_temporal from privado.claves_temporales where perfil_id = auth.uid();
  select encrypted_password into actual from auth.users where id = auth.uid();
  if huella_temporal is not null and actual is not distinct from huella_temporal then
    return false;
  end if;
  update public.perfiles set debe_cambiar_clave = false where id = auth.uid();
  delete from privado.claves_temporales where perfil_id = auth.uid();
  return true;
end $$;

revoke execute on function public.clave_cambiada() from public, anon;
grant execute on function public.clave_cambiada() to authenticated;
