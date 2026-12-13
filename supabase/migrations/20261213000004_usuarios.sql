-- Spec 04 · Gestión de usuarios desde la app (C-01, HU-04 a HU-06).
-- El alta y la baja pasan por la función de servidor `usuarios` (supabase/functions/usuarios),
-- porque crear y bloquear cuentas de Auth exige la service_role, que nunca va en el navegador.

-- ─────────────────────────────────────────────────────────── Editar: sin tocar `activo`

-- R23: desactivar solo lo hace desactivar_usuario(), que también ordena las tareas y la función bloquea la cuenta.
revoke update on public.perfiles from anon, authenticated;
grant update (nombre, telefono, perfil, disponible_desde, disponible_hasta) on public.perfiles to authenticated;

-- R2, P-38: un miembro del staff con tareas abiertas no pasa a administrador (las dejaría sin quien las ejecute).
create function privado.proteger_cambio_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.perfil = 'staff' and new.perfil <> 'staff' and exists (
    select 1 from public.tarea_responsables r join public.tareas t on t.id = r.tarea_id
    where r.perfil_id = old.id and t.completada_por is null and not t.eliminada
  ) then
    raise exception '% tiene tareas abiertas: quítalo de ellas antes de cambiar su perfil.', old.nombre using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger proteger_cambio_perfil before update of perfil on public.perfiles
  for each row execute function privado.proteger_cambio_perfil();

-- ─────────────────────────────────────────────────────────── Eliminar (desactivar)

-- R23, A3-06, S-04-5. La llama solo la función de servidor (service_role), con el id del administrador que la pidió.
create function public.desactivar_usuario(p_usuario uuid, p_admin uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u public.perfiles; en_ejecucion text;
begin
  if not exists (select 1 from public.perfiles where id = p_admin and perfil = 'admin' and activo) then
    raise exception 'Solo un administrador puede eliminar usuarios.' using errcode = 'P0001';
  end if;
  -- A3-06: siempre queda quien administre.
  if p_usuario = p_admin then
    raise exception 'No puedes eliminarte a ti mismo.' using errcode = 'P0001';
  end if;
  select * into u from public.perfiles where id = p_usuario for update;
  if u is null or not u.activo then
    raise exception 'Ese usuario no existe o ya fue eliminado.' using errcode = 'P0001';
  end if;

  -- S-04-5, R7: una tarea en ejecución no se puede modificar, así que su responsable no se elimina.
  select t.titulo into en_ejecucion
    from public.tarea_responsables r join public.tareas t on t.id = r.tarea_id
    where r.perfil_id = p_usuario and t.iniciada_en is not null and t.completada_por is null and not t.eliminada
    limit 1;
  if en_ejecucion is not null then
    raise exception '% está ejecutando «%». Espera a que termine antes de eliminarlo.', u.nombre, en_ejecucion using errcode = 'P0001';
  end if;

  -- S-04-5, R4: se le quita de sus tareas abiertas; las que quedan sin nadie pasan a «No asignada».
  -- Se toca cada tarea para que el cambio llegue en tiempo real (los responsables no se publican, spec 03).
  with quitadas as (
    delete from public.tarea_responsables r using public.tareas t
    where r.tarea_id = t.id and r.perfil_id = p_usuario and t.completada_por is null and not t.eliminada
    returning r.tarea_id
  )
  update public.tareas set titulo = titulo where id in (select tarea_id from quitadas);

  -- R23: no se borra; su nombre se conserva en las tareas que completó (tareas.completada_por).
  update public.perfiles set activo = false where id = p_usuario;
end $$;

revoke execute on function public.desactivar_usuario(uuid, uuid) from public, anon, authenticated;
grant execute on function public.desactivar_usuario(uuid, uuid) to service_role;
