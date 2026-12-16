-- Add the short preset to the persisted timer contract.
alter table public.rooms drop constraint if exists rooms_timer_duration_ms_check;
alter table public.rooms add constraint rooms_timer_duration_ms_check
  check (timer_duration_ms in (30000, 60000, 120000, 180000, 300000));

create or replace function public.set_room_timer_preferences(
  room_code_input text,
  enabled_input boolean,
  duration_ms_input integer
)
returns void language plpgsql security definer set search_path = '' as $$
declare target_room public.rooms; actor public.room_members;
begin
  if duration_ms_input not in (30000,60000,120000,180000,300000) then
    raise exception 'INVALID_TIMER_DURATION';
  end if;
  select room.* into target_room from public.rooms room
  where room.code=upper(room_code_input) and room.status='open' for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  select member.* into actor from public.room_members member
  where member.room_id=target_room.id and member.user_id=auth.uid();
  if not found then raise exception 'NOT_MEMBER'; end if;
  if actor.role not in ('host','moderator') then raise exception 'FORBIDDEN'; end if;
  update public.rooms set timer_enabled=enabled_input,
    timer_duration_ms=duration_ms_input, timer_status='idle',
    timer_started_at=null, timer_remaining_ms=duration_ms_input
  where id=target_room.id;
  perform public.emit_room_event(target_room.id,'timer_settings_changed',actor.id);
end; $$;

create or replace function public.start_room_timer(room_code_input text, duration_ms_input integer)
returns void language plpgsql security definer set search_path = '' as $$
declare target_room public.rooms; actor public.room_members;
begin
  if duration_ms_input not in (30000,60000,120000,180000,300000) then
    raise exception 'INVALID_TIMER_DURATION';
  end if;
  select room.* into target_room from public.rooms room
  where room.code=upper(room_code_input) and room.status='open' for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  select member.* into actor from public.room_members member
  where member.room_id=target_room.id and member.user_id=auth.uid();
  if not found then raise exception 'NOT_MEMBER'; end if;
  if actor.role not in ('host','moderator') then raise exception 'FORBIDDEN'; end if;
  if not target_room.timer_enabled then raise exception 'TIMER_DISABLED'; end if;
  update public.rooms set timer_duration_ms=duration_ms_input,
    timer_status='running', timer_started_at=now(),
    timer_remaining_ms=duration_ms_input where id=target_room.id;
  perform public.emit_room_event(target_room.id,'timer_started',actor.id);
end; $$;

revoke all on function public.set_room_timer_preferences(text,boolean,integer) from public,anon,authenticated;
revoke all on function public.start_room_timer(text,integer) from public,anon,authenticated;
grant execute on function public.set_room_timer_preferences(text,boolean,integer) to authenticated;
grant execute on function public.start_room_timer(text,integer) to authenticated;
notify pgrst, 'reload schema';
