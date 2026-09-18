-- Permite votar nada más crear una sala. Los tickets pasan a ser opcionales.
alter table public.rounds alter column story_id drop not null;

create or replace function public.create_room(display_name_input text, room_name_input text default 'Planning session')
returns text
language plpgsql
security definer
set search_path = public
as $$
declare new_room public.rooms;
declare new_member public.room_members;
declare new_round public.rounds;
declare candidate text;
begin
  if auth.uid() is null then raise exception 'UNAUTHENTICATED'; end if;
  if char_length(trim(display_name_input)) not between 1 and 40 then raise exception 'INVALID_NAME'; end if;

  loop
    candidate := upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 6));
    exit when not exists (select 1 from public.rooms where code = candidate);
  end loop;

  insert into public.rooms(code, name, host_user_id)
  values (candidate, coalesce(nullif(trim(room_name_input), ''), 'Planning session'), auth.uid())
  returning * into new_room;

  insert into public.room_members(room_id, user_id, display_name, role)
  values (new_room.id, auth.uid(), trim(display_name_input), 'host')
  returning * into new_member;

  insert into public.rounds(room_id, story_id, sequence)
  values (new_room.id, null, 1)
  returning * into new_round;
  update public.rooms set current_round_id = new_round.id where id = new_room.id;

  perform public.emit_room_event(new_room.id, 'room_created', new_member.id);
  return candidate;
end;
$$;

create or replace function public.start_quick_round(room_code_input text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare target_room public.rooms;
declare actor public.room_members;
declare new_round public.rounds;
declare next_sequence integer;
begin
  select * into target_room from public.rooms where code = upper(room_code_input) for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  select * into actor from public.room_members where room_id = target_room.id and user_id = auth.uid();
  if not found then raise exception 'NOT_MEMBER'; end if;
  if actor.role not in ('host', 'moderator') then raise exception 'FORBIDDEN'; end if;

  update public.rounds set status = 'closed', closed_at = now()
  where room_id = target_room.id and status in ('voting', 'revealed');
  select coalesce(max(sequence), 0) + 1 into next_sequence from public.rounds where room_id = target_room.id;
  insert into public.rounds(room_id, story_id, sequence)
  values (target_room.id, null, next_sequence)
  returning * into new_round;
  update public.rooms set active_story_id = null, current_round_id = new_round.id where id = target_room.id;
  perform public.emit_room_event(target_room.id, 'quick_round_started', actor.id);
end;
$$;

grant execute on function public.start_quick_round(text) to authenticated;
