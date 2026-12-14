-- Spec 07 · Bloqueo «En edición» entre administradores (R17, P-24, HU-17, DT-07).
-- Gana quien abre el formulario primero (S-07-2). La marca dura 90 segundos y el formulario la renueva
-- cada 30 mientras está abierto (S-07-1): si alguien cierra la pestaña, la tarea se libera sola.

-- ─────────────────────────────────────────────────────────── Tabla de marcas

-- Una fila por tarea que alguna vez se editó. Soltar la marca deja admin_id en null en vez de borrar la fila:
-- Realtime no aplica RLS a los delete, y así el staff nunca recibe nada de esta tabla.
create table public.ediciones (
  tarea_id uuid primary key references public.tareas (id) on delete cascade,
  admin_id uuid references public.perfiles (id) on delete set null,
  hasta timestamptz not null default now()
);

alter table public.ediciones enable row level security;

-- Solo los administradores ven quién edita qué. Nadie escribe directo: solo las funciones de abajo.
create policy "ediciones: lectura del administrador" on public.ediciones for select to authenticated
  using (privado.es_admin());
revoke all on public.ediciones from anon, authenticated;
grant select on public.ediciones to authenticated;

-- ─────────────────────────────────────────────────────────── Tomar, renovar y soltar

-- Toma la marca, o la renueva si ya es suya. Devuelve null si la tiene; si otro administrador la tiene vigente,
-- devuelve su nombre y no cambia nada. Bloquea la fila antes de decidir: dos administradores que abren
-- la misma tarea a la vez no pueden quedarse los dos con la marca.
create function public.tomar_edicion(p_tarea uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare e public.ediciones; v_nombre text;
begin
  if not privado.es_admin() then raise exception 'Solo el administrador gestiona tareas.' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.tareas where id = p_tarea and not eliminada) then
    raise exception 'Esa tarea ya no existe.' using errcode = 'P0001';
  end if;
  -- R7, R16: una tarea en ejecución o completada no se edita, así que tampoco se marca.
  if not privado.tarea_reasignable(p_tarea) then
    raise exception 'Esta tarea ya no se puede editar.' using errcode = 'P0001';
  end if;
  insert into public.ediciones (tarea_id) values (p_tarea) on conflict (tarea_id) do nothing;
  select * into e from public.ediciones where tarea_id = p_tarea for update;
  if e.admin_id is not null and e.admin_id <> auth.uid() and e.hasta > now() then
    select nombre into v_nombre from public.perfiles where id = e.admin_id;
    return coalesce(v_nombre, 'otro administrador');
  end if;
  update public.ediciones set admin_id = auth.uid(), hasta = now() + interval '90 seconds' where tarea_id = p_tarea;  -- S-07-1
  return null;
end $$;

-- Suelta la marca propia al guardar o cancelar (S-07-5). La de otro administrador no se toca (S-07-2).
create function public.soltar_edicion(p_tarea uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not privado.es_admin() then raise exception 'Solo el administrador gestiona tareas.' using errcode = 'P0001'; end if;
  update public.ediciones set admin_id = null, hasta = now() where tarea_id = p_tarea and admin_id = auth.uid();
end $$;

revoke execute on function public.tomar_edicion(uuid), public.soltar_edicion(uuid) from public, anon;
grant execute on function public.tomar_edicion(uuid), public.soltar_edicion(uuid) to authenticated;

-- ─────────────────────────────────────────────────────────── R17 en la base de datos

-- Ningún otro administrador cambia una tarea con marca vigente: ni sus datos (guardar_tarea, reasignar, eliminar),
-- ni sus pasos, ni sus responsables, aunque llame a la API directamente. El staff no es administrador:
-- marcar pasos y finalizar siguen igual (S-07-3).
create function privado.respetar_edicion() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_tarea uuid; v_nombre text;
begin
  if tg_op = 'DELETE' then
    v_tarea := old.tarea_id;
  elsif tg_table_name = 'tareas' then
    v_tarea := new.id;
  else
    v_tarea := new.tarea_id;
  end if;
  if privado.es_admin() then
    -- Bloquea la marca hasta el final del guardado: quien la pida mientras tanto espera y luego lee los datos nuevos.
    perform 1 from public.ediciones where tarea_id = v_tarea for share;
    select p.nombre into v_nombre
      from public.ediciones e join public.perfiles p on p.id = e.admin_id
      where e.tarea_id = v_tarea and e.admin_id <> auth.uid() and e.hasta > now();
    if found then
      raise exception 'Esta tarea está en edición por %. Tus cambios no se guardaron.', v_nombre using errcode = 'P0001';
    end if;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;

create trigger respetar_edicion before update on public.tareas
  for each row execute function privado.respetar_edicion();
create trigger respetar_edicion before insert or update or delete on public.pasos
  for each row execute function privado.respetar_edicion();
create trigger respetar_edicion before insert or delete on public.tarea_responsables
  for each row execute function privado.respetar_edicion();

revoke execute on function privado.respetar_edicion() from public, anon, authenticated;

-- ─────────────────────────────────────────────────────────── Tiempo real

-- El tablero de los demás administradores ve la marca aparecer y desaparecer sin recargar. Solo hay insert y update
-- (nunca delete), que sí pasan por RLS: el staff no recibe estos cambios.
alter publication supabase_realtime add table public.ediciones;
