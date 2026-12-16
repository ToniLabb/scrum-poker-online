-- Keep the public timer mutation self-contained. This also replaces the
-- initial version safely in databases where 202609210003 is already applied.
create or replace function public.set_room_timer_preferences(
  room_code_input text,
  enabled_input boolean,
  duration_ms_input integer
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_room public.rooms;
  actor public.room_members;
begin
  if duration_ms_input not in (60000, 120000, 180000, 300000) then
    raise exception 'INVALID_TIMER_DURATION';
  end if;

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

  update public.rooms as room
  set timer_enabled = enabled_input,
      timer_duration_ms = duration_ms_input,
      timer_status = 'idle',
      timer_started_at = null,
      timer_remaining_ms = duration_ms_input
  where room.id = target_room.id;

  perform public.emit_room_event(target_room.id, 'timer_settings_changed', actor.id);
end;
$$;

revoke all on function public.set_room_timer_preferences(text, boolean, integer)
  from public, anon, authenticated;
grant execute on function public.set_room_timer_preferences(text, boolean, integer)
  to authenticated;

-- These tables are intentionally RPC-only. Explicit deny policies document
-- that design and silence the RLS-without-policy linter without exposing rows.
create policy "no direct estimation history access"
on public.estimation_history for all to authenticated
using (false) with check (false);

create policy "no direct rooms access" on public.rooms for all to authenticated
using (false) with check (false);
create policy "no direct room members access" on public.room_members for all to authenticated
using (false) with check (false);
create policy "no direct stories access" on public.stories for all to authenticated
using (false) with check (false);
create policy "no direct rounds access" on public.rounds for all to authenticated
using (false) with check (false);
create policy "no direct votes access" on public.votes for all to authenticated
using (false) with check (false);

notify pgrst, 'reload schema';
