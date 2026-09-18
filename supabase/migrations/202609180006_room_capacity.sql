-- Keep the visual table, Realtime fan-out and anonymous usage predictable.
-- The host counts as one of the 20 participants.

create or replace function public.join_room(
  room_code_input text,
  display_name_input text,
  role_input public.member_role default 'voter'
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_room public.rooms;
  joined_member public.room_members;
begin
  if auth.uid() is null then raise exception 'UNAUTHENTICATED'; end if;
  if role_input not in ('voter', 'spectator') then raise exception 'INVALID_ROLE'; end if;
  if char_length(trim(display_name_input)) not between 1 and 40 then raise exception 'INVALID_NAME'; end if;

  select room.* into target_room
  from public.rooms as room
  where room.code = upper(room_code_input)
    and room.status = 'open'
    and room.expires_at > now()
  for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;

  -- Existing members may reconnect even if the room already reached its cap.
  if not exists (
    select 1 from public.room_members as member
    where member.room_id = target_room.id and member.user_id = auth.uid()
  ) and (
    select count(*) from public.room_members as member where member.room_id = target_room.id
  ) >= 20 then
    raise exception 'ROOM_FULL';
  end if;

  insert into public.room_members(room_id, user_id, display_name, role)
  values (target_room.id, auth.uid(), trim(display_name_input), role_input)
  on conflict (room_id, user_id) do update
    set display_name = excluded.display_name,
        role = case
          when public.room_members.role in ('host', 'moderator') then public.room_members.role
          else excluded.role
        end,
        last_seen_at = now()
  returning * into joined_member;

  perform public.emit_room_event(target_room.id, 'member_joined', joined_member.id);
end;
$$;

revoke all on function public.join_room(text, text, public.member_role)
  from public, anon, authenticated;
grant execute on function public.join_room(text, text, public.member_role)
  to authenticated;
