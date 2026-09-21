-- Optional room-level automatic reveal. Disabled by default so existing rooms
-- keep the facilitator-controlled flow.

alter table public.rooms
  add column if not exists auto_reveal boolean not null default false;

create or replace function public.set_auto_reveal(room_code_input text, enabled_input boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_room public.rooms;
  actor public.room_members;
  active_round public.rounds;
  revealed_now boolean := false;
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

  update public.rooms as room
  set auto_reveal = enabled_input
  where room.id = target_room.id;

  if enabled_input then
    select round.* into active_round
    from public.rounds as round
    where round.id = target_room.current_round_id and round.status = 'voting';

    if found
      and exists (
        select 1 from public.room_members as member
        where member.room_id = target_room.id and member.role <> 'spectator'
      )
      and not exists (
        select 1
        from public.room_members as member
        where member.room_id = target_room.id
          and member.role <> 'spectator'
          and not exists (
            select 1 from public.votes as vote
            where vote.round_id = active_round.id and vote.member_id = member.id
          )
      ) then
      update public.rounds as round
      set status = 'revealed', revealed_at = now()
      where round.id = active_round.id and round.status = 'voting';
      revealed_now := found;
    end if;
  end if;

  perform public.emit_room_event(
    target_room.id,
    case when revealed_now then 'round_auto_revealed' else 'auto_reveal_changed' end,
    actor.id
  );
end;
$$;

create or replace function public.submit_vote(room_code_input text, card_input text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_room public.rooms;
  actor public.room_members;
  active_round public.rounds;
  revealed_now boolean := false;
begin
  select room.* into target_room
  from public.rooms as room
  where room.code = upper(room_code_input) and room.status = 'open'
  for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;

  select member.* into actor
  from public.room_members as member
  where member.room_id = target_room.id and member.user_id = auth.uid();
  if not found or actor.role = 'spectator' then raise exception 'FORBIDDEN'; end if;

  select round.* into active_round
  from public.rounds as round
  where round.id = target_room.current_round_id and round.status = 'voting';
  if not found then raise exception 'ROUND_NOT_OPEN'; end if;
  if not (target_room.deck ? card_input) then raise exception 'INVALID_CARD'; end if;

  insert into public.votes(round_id, member_id, card_key)
  values (active_round.id, actor.id, card_input)
  on conflict (round_id, member_id) do update
    set card_key = excluded.card_key, updated_at = now();

  if target_room.auto_reveal
    and not exists (
      select 1
      from public.room_members as member
      where member.room_id = target_room.id
        and member.role <> 'spectator'
        and not exists (
          select 1 from public.votes as vote
          where vote.round_id = active_round.id and vote.member_id = member.id
        )
    ) then
    update public.rounds as round
    set status = 'revealed', revealed_at = now()
    where round.id = active_round.id and round.status = 'voting';
    revealed_now := found;
  end if;

  perform public.emit_room_event(
    target_room.id,
    case when revealed_now then 'round_auto_revealed' else 'vote_changed' end,
    actor.id
  );
end;
$$;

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
  select member.* into actor
  from public.room_members as member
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

revoke all on function public.set_auto_reveal(text, boolean) from public, anon, authenticated;
grant execute on function public.set_auto_reveal(text, boolean) to authenticated;

-- Replacing these functions preserves existing grants, but keep the intended
-- allowlist explicit for fresh and replayed environments.
revoke all on function public.submit_vote(text, text) from public, anon, authenticated;
grant execute on function public.submit_vote(text, text) to authenticated;
revoke all on function public.get_room_state(text) from public, anon, authenticated;
grant execute on function public.get_room_state(text) to authenticated;
