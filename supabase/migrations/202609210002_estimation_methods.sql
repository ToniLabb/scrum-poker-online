-- Room-level estimation decks. Values are stored as text so numeric and
-- categorical scales share the same secure voting path.
alter table public.rooms
  add column if not exists estimation_method text not null default 'fibonacci'
  check (estimation_method in ('fibonacci', 'modified_fibonacci', 'tshirt', 'powers_of_two', 'linear'));

create or replace function public.create_room(
  display_name_input text,
  room_name_input text default 'Planning session',
  estimation_method_input text default 'fibonacci'
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_room public.rooms;
  new_member public.room_members;
  new_round public.rounds;
  candidate text;
  selected_deck jsonb;
begin
  if auth.uid() is null then raise exception 'UNAUTHENTICATED'; end if;
  if char_length(trim(display_name_input)) not between 1 and 40 then raise exception 'INVALID_NAME'; end if;

  selected_deck := case estimation_method_input
    when 'fibonacci' then '["0","1","2","3","5","8","13","21","?","coffee"]'::jsonb
    when 'modified_fibonacci' then '["0","0.5","1","2","3","5","8","13","20","40","100","?","coffee"]'::jsonb
    when 'tshirt' then '["XS","S","M","L","XL","XXL","?","coffee"]'::jsonb
    when 'powers_of_two' then '["1","2","4","8","16","32","64","?","coffee"]'::jsonb
    when 'linear' then '["1","2","3","4","5","6","7","8","9","10","?","coffee"]'::jsonb
    else null
  end;
  if selected_deck is null then raise exception 'INVALID_ESTIMATION_METHOD'; end if;

  loop
    candidate := upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 6));
    exit when not exists (select 1 from public.rooms as room where room.code = candidate);
  end loop;

  insert into public.rooms(code, name, host_user_id, estimation_method, deck)
  values (
    candidate,
    coalesce(nullif(trim(room_name_input), ''), 'Planning session'),
    auth.uid(),
    estimation_method_input,
    selected_deck
  )
  returning * into new_room;

  insert into public.room_members(room_id, user_id, display_name, role)
  values (new_room.id, auth.uid(), trim(display_name_input), 'host')
  returning * into new_member;

  insert into public.rounds(room_id, story_id, sequence)
  values (new_room.id, null, 1)
  returning * into new_round;
  update public.rooms as room set current_round_id = new_round.id where room.id = new_room.id;

  perform public.emit_room_event(new_room.id, 'room_created', new_member.id);
  return candidate;
end;
$$;

-- Keep the previous signature private so clients cannot bypass the explicit
-- method contract after this migration.
revoke all on function public.create_room(text, text) from public, anon, authenticated;
revoke all on function public.create_room(text, text, text) from public, anon, authenticated;
grant execute on function public.create_room(text, text, text) to authenticated;

create or replace function public.get_room_state(room_code_input text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_room public.rooms;
  actor public.room_members;
  active_round public.rounds;
  active_story public.stories;
begin
  if auth.uid() is null then raise exception 'UNAUTHENTICATED'; end if;
  select room.* into target_room
  from public.rooms as room
  where room.code = upper(room_code_input) and room.status = 'open' and room.expires_at > now();
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  select member.* into actor from public.room_members as member
  where member.room_id = target_room.id and member.user_id = auth.uid();
  if not found then raise exception 'NOT_MEMBER'; end if;
  select round.* into active_round from public.rounds as round where round.id = target_room.current_round_id;
  select story.* into active_story from public.stories as story where story.id = target_room.active_story_id;

  update public.room_members as member set last_seen_at = now() where member.id = actor.id;

  return jsonb_build_object(
    'id', target_room.id,
    'code', target_room.code,
    'name', target_room.name,
    'version', target_room.version,
    'currentUserId', auth.uid(),
    'currentMemberId', actor.id,
    'currentRole', actor.role,
    'autoReveal', target_room.auto_reveal,
    'estimationMethod', target_room.estimation_method,
    'deck', target_room.deck,
    'round', case when active_round.id is null then null else jsonb_build_object('id', active_round.id, 'status', active_round.status, 'startedAt', active_round.started_at) end,
    'story', case when active_story.id is null then null else jsonb_build_object('id', active_story.id, 'title', active_story.title, 'description', active_story.description, 'finalEstimate', active_story.final_estimate, 'status', active_story.status) end,
    'members', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', member.id,
        'displayName', member.display_name,
        'role', member.role,
        'hasVoted', vote.member_id is not null,
        'vote', case when active_round.status = 'revealed' or member.id = actor.id then vote.card_key else null end
      ) order by member.joined_at)
      from public.room_members as member
      left join public.votes as vote on vote.member_id = member.id and vote.round_id = active_round.id
      where member.room_id = target_room.id
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.get_room_state(text) from public, anon, authenticated;
grant execute on function public.get_room_state(text) to authenticated;
