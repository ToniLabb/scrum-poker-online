-- PostgreSQL resolves the CASE branches as text unless the timer enum is
-- explicit, which made pausing fail at runtime.
create or replace function public.pause_room_timer(room_code_input text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_room public.rooms;
  actor public.room_members;
  remaining integer;
begin
  select room.* into target_room
  from public.rooms as room
  where room.code = upper(room_code_input) and room.status = 'open'
  for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;

  select member.* into actor
  from public.room_members as member
  where member.room_id = target_room.id and member.user_id = auth.uid();
  if not found then raise exception 'NOT_MEMBER'; end if;
  if actor.role not in ('host', 'moderator') then raise exception 'FORBIDDEN'; end if;
  if target_room.timer_status <> 'running' then raise exception 'TIMER_NOT_RUNNING'; end if;

  remaining := greatest(
    0,
    target_room.timer_remaining_ms
      - (extract(epoch from (now() - target_room.timer_started_at)) * 1000)::integer
  );

  update public.rooms as room
  set timer_status = case
        when remaining = 0 then 'finished'::public.timer_status
        else 'paused'::public.timer_status
      end,
      timer_started_at = null,
      timer_remaining_ms = remaining
  where room.id = target_room.id;

  perform public.emit_room_event(target_room.id, 'timer_paused', actor.id);
end;
$$;

revoke all on function public.pause_room_timer(text) from public, anon, authenticated;
grant execute on function public.pause_room_timer(text) to authenticated;
notify pgrst, 'reload schema';
