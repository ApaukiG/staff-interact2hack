-- Spec 06 · Cambio obligatorio de la contraseña temporal al primer ingreso (S-06-4, P-07, DT-18).

-- La pone la función de servidor `usuarios` al crear a alguien desde la app. El primer administrador,
-- creado en el panel de Supabase, queda en false. Nadie la escribe directo: authenticated no tiene
-- permiso de update sobre esta columna (ver 20261213000004_usuarios.sql).
alter table public.perfiles add column debe_cambiar_clave boolean not null default false;

-- S-06-4: cada usuario solo puede quitar su propia marca, después de cambiar su contraseña.
-- Si alguien la llama sin cambiar la contraseña, solo se salta su propio paso: no afecta a nadie más.
create function public.clave_cambiada() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Inicia sesión de nuevo.' using errcode = 'P0001';
  end if;
  update public.perfiles set debe_cambiar_clave = false where id = auth.uid();
end $$;

revoke execute on function public.clave_cambiada() from public, anon;
grant execute on function public.clave_cambiada() to authenticated;
