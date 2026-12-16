-- Expose the opt-in flag for databases that applied get_room_state before the
-- timer_enabled column was introduced.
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
  remaining integer;
  effective_status public.timer_status;
begin
  if auth.uid() is null then raise exception 'UNAUTHENTICATED'; end if;

  select room.* into target_room
  from public.rooms as room
  where room.code = upper(room_code_input)
    and room.status = 'open'
    and room.expires_at > now();
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;

  select member.* into actor
  from public.room_members as member
  where member.room_id = target_room.id and member.user_id = auth.uid();
  if not found then raise exception 'NOT_MEMBER'; end if;

  select round.* into active_round
  from public.rounds as round where round.id = target_room.current_round_id;
  select story.* into active_story
  from public.stories as story where story.id = target_room.active_story_id;

  update public.room_members as member
  set last_seen_at = now() where member.id = actor.id;

  remaining := case
    when target_room.timer_status = 'running' then greatest(
      0,
      target_room.timer_remaining_ms
        - (extract(epoch from (now() - target_room.timer_started_at)) * 1000)::integer
    )
    else target_room.timer_remaining_ms
  end;
  effective_status := case
    when target_room.timer_status = 'running' and remaining = 0 then 'finished'
    else target_room.timer_status
  end;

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
    'timerEnabled', target_room.timer_enabled,
    'timer', jsonb_build_object(
      'durationMs', target_room.timer_duration_ms,
      'status', effective_status,
      'startedAt', target_room.timer_started_at,
      'remainingMs', target_room.timer_remaining_ms
    ),
    'round', case when active_round.id is null then null else jsonb_build_object(
      'id', active_round.id,
      'status', active_round.status,
      'startedAt', active_round.started_at
    ) end,
    'story', case when active_story.id is null then null else jsonb_build_object(
      'id', active_story.id,
      'title', active_story.title,
      'description', active_story.description,
      'finalEstimate', active_story.final_estimate,
      'status', active_story.status
    ) end,
    'members', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', member.id,
        'displayName', member.display_name,
        'role', member.role,
        'hasVoted', vote.member_id is not null,
        'vote', case
          when active_round.status = 'revealed' or member.id = actor.id then vote.card_key
          else null
        end
      ) order by member.joined_at)
      from public.room_members as member
      left join public.votes as vote
        on vote.member_id = member.id and vote.round_id = active_round.id
      where member.room_id = target_room.id
    ), '[]'::jsonb),
    'history', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', history.id,
        'roundId', history.round_id,
        'ticketId', history.story_id,
        'ticketTitle', history.ticket_title,
        'finalEstimate', history.final_estimate,
        'average', history.average,
        'minEstimate', history.min_estimate,
        'maxEstimate', history.max_estimate,
        'consensus', history.consensus,
        'voterCount', history.voter_count,
        'deckType', history.deck_type,
        'createdAt', history.created_at
      ) order by history.created_at desc)
      from public.estimation_history as history
      where history.room_id = target_room.id
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.get_room_state(text) from public, anon, authenticated;
grant execute on function public.get_room_state(text) to authenticated;

notify pgrst, 'reload schema';
