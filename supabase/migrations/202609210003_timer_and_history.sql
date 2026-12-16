-- Synchronized room timer and room-lifetime estimation history.
create type public.timer_status as enum ('idle', 'running', 'paused', 'finished');

alter table public.rooms
  add column timer_enabled boolean not null default false,
  add column timer_duration_ms integer not null default 120000 check (timer_duration_ms in (60000, 120000, 180000, 300000)),
  add column timer_status public.timer_status not null default 'idle',
  add column timer_started_at timestamptz,
  add column timer_remaining_ms integer not null default 120000 check (timer_remaining_ms >= 0);

create table public.estimation_history (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  round_id uuid not null references public.rounds(id) on delete cascade,
  story_id uuid references public.stories(id) on delete set null,
  ticket_title text,
  final_estimate text,
  average numeric,
  min_estimate text,
  max_estimate text,
  consensus boolean not null default false,
  voter_count integer not null default 0,
  deck_type text not null,
  created_at timestamptz not null default now(),
  unique (round_id)
);
create index estimation_history_room_created_idx on public.estimation_history(room_id, created_at desc);
alter table public.estimation_history enable row level security;
revoke all on public.estimation_history from public, anon, authenticated;

create or replace function public.require_facilitator(room_code_input text)
returns public.rooms
language plpgsql security definer set search_path = '' as $$
declare target_room public.rooms; actor public.room_members;
begin
  select room.* into target_room from public.rooms room
  where room.code = upper(room_code_input) and room.status = 'open' for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  select member.* into actor from public.room_members member
  where member.room_id = target_room.id and member.user_id = auth.uid();
  if not found then raise exception 'NOT_MEMBER'; end if;
  if actor.role not in ('host', 'moderator') then raise exception 'FORBIDDEN'; end if;
  return target_room;
end; $$;

create or replace function public.start_room_timer(room_code_input text, duration_ms_input integer)
returns void language plpgsql security definer set search_path = '' as $$
declare target_room public.rooms; actor_id uuid;
begin
  target_room := public.require_facilitator(room_code_input);
  if duration_ms_input not in (60000,120000,180000,300000) then raise exception 'INVALID_TIMER_DURATION'; end if;
  select id into actor_id from public.room_members where room_id=target_room.id and user_id=auth.uid();
  update public.rooms set timer_duration_ms=duration_ms_input, timer_status='running',
    timer_started_at=now(), timer_remaining_ms=duration_ms_input where id=target_room.id;
  perform public.emit_room_event(target_room.id, 'timer_started', actor_id);
end; $$;

create or replace function public.set_room_timer_preferences(room_code_input text, enabled_input boolean, duration_ms_input integer)
returns void language plpgsql security definer set search_path = '' as $$
declare target_room public.rooms; actor_id uuid;
begin
  target_room := public.require_facilitator(room_code_input);
  if duration_ms_input not in (60000,120000,180000,300000) then raise exception 'INVALID_TIMER_DURATION'; end if;
  select member.id into actor_id from public.room_members member where member.room_id=target_room.id and member.user_id=auth.uid();
  update public.rooms set timer_enabled=enabled_input, timer_duration_ms=duration_ms_input,
    timer_status='idle', timer_started_at=null, timer_remaining_ms=duration_ms_input where id=target_room.id;
  perform public.emit_room_event(target_room.id, 'timer_settings_changed', actor_id);
end; $$;

create or replace function public.pause_room_timer(room_code_input text)
returns void language plpgsql security definer set search_path = '' as $$
declare target_room public.rooms; actor_id uuid; remaining integer;
begin
  target_room := public.require_facilitator(room_code_input);
  if target_room.timer_status <> 'running' then raise exception 'TIMER_NOT_RUNNING'; end if;
  remaining := greatest(0, target_room.timer_remaining_ms - (extract(epoch from (now()-target_room.timer_started_at))*1000)::integer);
  select id into actor_id from public.room_members where room_id=target_room.id and user_id=auth.uid();
  update public.rooms set timer_status=case when remaining=0 then 'finished' else 'paused' end,
    timer_started_at=null, timer_remaining_ms=remaining where id=target_room.id;
  perform public.emit_room_event(target_room.id, 'timer_paused', actor_id);
end; $$;

create or replace function public.resume_room_timer(room_code_input text)
returns void language plpgsql security definer set search_path = '' as $$
declare target_room public.rooms; actor_id uuid;
begin
  target_room := public.require_facilitator(room_code_input);
  if target_room.timer_status <> 'paused' or target_room.timer_remaining_ms <= 0 then raise exception 'TIMER_NOT_PAUSED'; end if;
  select id into actor_id from public.room_members where room_id=target_room.id and user_id=auth.uid();
  update public.rooms set timer_status='running', timer_started_at=now() where id=target_room.id;
  perform public.emit_room_event(target_room.id, 'timer_resumed', actor_id);
end; $$;

create or replace function public.reset_room_timer(room_code_input text)
returns void language plpgsql security definer set search_path = '' as $$
declare target_room public.rooms; actor_id uuid;
begin
  target_room := public.require_facilitator(room_code_input);
  select id into actor_id from public.room_members where room_id=target_room.id and user_id=auth.uid();
  update public.rooms set timer_status='idle', timer_started_at=null,
    timer_remaining_ms=timer_duration_ms where id=target_room.id;
  perform public.emit_room_event(target_room.id, 'timer_reset', actor_id);
end; $$;

create or replace function public.record_revealed_estimation()
returns trigger language plpgsql security definer set search_path = '' as $$
declare target_room public.rooms; title text; count_votes integer; distinct_votes integer;
  numeric_count integer; avg_vote numeric; min_vote numeric; max_vote numeric; mode_vote text;
begin
  if new.status <> 'revealed' or old.status = 'revealed' then return new; end if;
  select room.* into target_room from public.rooms room where room.id=new.room_id;
  select story.title into title from public.stories story where story.id=new.story_id;
  select count(*), count(distinct vote.card_key),
    count(*) filter (where vote.card_key ~ '^-?[0-9]+(\.[0-9]+)?$'),
    avg(vote.card_key::numeric) filter (where vote.card_key ~ '^-?[0-9]+(\.[0-9]+)?$'),
    min(vote.card_key::numeric) filter (where vote.card_key ~ '^-?[0-9]+(\.[0-9]+)?$'),
    max(vote.card_key::numeric) filter (where vote.card_key ~ '^-?[0-9]+(\.[0-9]+)?$')
  into count_votes, distinct_votes, numeric_count, avg_vote, min_vote, max_vote
  from public.votes vote where vote.round_id=new.id;
  select vote.card_key into mode_vote from public.votes vote where vote.round_id=new.id
    group by vote.card_key order by count(*) desc, vote.card_key limit 1;
  insert into public.estimation_history(room_id,round_id,story_id,ticket_title,final_estimate,average,min_estimate,max_estimate,consensus,voter_count,deck_type)
  values(new.room_id,new.id,new.story_id,title,mode_vote,
    case when numeric_count>0 then round(avg_vote,2) end,
    case when numeric_count>0 then min_vote::text end, case when numeric_count>0 then max_vote::text end,
    count_votes>1 and distinct_votes=1,count_votes,target_room.estimation_method)
  on conflict(round_id) do update set ticket_title=excluded.ticket_title, final_estimate=excluded.final_estimate,
    average=excluded.average,min_estimate=excluded.min_estimate,max_estimate=excluded.max_estimate,
    consensus=excluded.consensus,voter_count=excluded.voter_count,created_at=now();
  return new;
end; $$;
create trigger record_revealed_estimation_trigger after update of status on public.rounds
for each row execute function public.record_revealed_estimation();

create or replace function public.reset_timer_on_new_round()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.current_round_id is distinct from new.current_round_id then
    new.timer_status := 'idle'; new.timer_started_at := null; new.timer_remaining_ms := new.timer_duration_ms;
  end if;
  return new;
end; $$;
create trigger reset_timer_on_new_round_trigger before update of current_round_id on public.rooms
for each row execute function public.reset_timer_on_new_round();

create or replace function public.reset_timer_on_round_restart()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.status = 'revealed' and new.status = 'voting' then
    update public.rooms set timer_status='idle', timer_started_at=null,
      timer_remaining_ms=timer_duration_ms where id=new.room_id;
  end if;
  return new;
end; $$;
create trigger reset_timer_on_round_restart_trigger after update of status on public.rounds
for each row execute function public.reset_timer_on_round_restart();

create or replace function public.get_room_state(room_code_input text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare target_room public.rooms; actor public.room_members; active_round public.rounds; active_story public.stories;
  remaining integer; effective_status public.timer_status;
begin
  if auth.uid() is null then raise exception 'UNAUTHENTICATED'; end if;
  select room.* into target_room from public.rooms room where room.code=upper(room_code_input) and room.status='open' and room.expires_at>now();
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  select member.* into actor from public.room_members member where member.room_id=target_room.id and member.user_id=auth.uid();
  if not found then raise exception 'NOT_MEMBER'; end if;
  select round.* into active_round from public.rounds round where round.id=target_room.current_round_id;
  select story.* into active_story from public.stories story where story.id=target_room.active_story_id;
  update public.room_members member set last_seen_at=now() where member.id=actor.id;
  remaining := case when target_room.timer_status='running' then greatest(0,target_room.timer_remaining_ms-(extract(epoch from(now()-target_room.timer_started_at))*1000)::integer) else target_room.timer_remaining_ms end;
  effective_status := case when target_room.timer_status='running' and remaining=0 then 'finished' else target_room.timer_status end;
  return jsonb_build_object('id',target_room.id,'code',target_room.code,'name',target_room.name,'version',target_room.version,
    'currentUserId',auth.uid(),'currentMemberId',actor.id,'currentRole',actor.role,'autoReveal',target_room.auto_reveal,
    'estimationMethod',target_room.estimation_method,'deck',target_room.deck,'timerEnabled',target_room.timer_enabled,
    'timer',jsonb_build_object('durationMs',target_room.timer_duration_ms,'status',effective_status,'startedAt',target_room.timer_started_at,'remainingMs',target_room.timer_remaining_ms),
    'round',case when active_round.id is null then null else jsonb_build_object('id',active_round.id,'status',active_round.status,'startedAt',active_round.started_at) end,
    'story',case when active_story.id is null then null else jsonb_build_object('id',active_story.id,'title',active_story.title,'description',active_story.description,'finalEstimate',active_story.final_estimate,'status',active_story.status) end,
    'members',coalesce((select jsonb_agg(jsonb_build_object('id',member.id,'displayName',member.display_name,'role',member.role,'hasVoted',vote.member_id is not null,'vote',case when active_round.status='revealed' or member.id=actor.id then vote.card_key else null end) order by member.joined_at) from public.room_members member left join public.votes vote on vote.member_id=member.id and vote.round_id=active_round.id where member.room_id=target_room.id),'[]'::jsonb),
    'history',coalesce((select jsonb_agg(jsonb_build_object('id',history.id,'roundId',history.round_id,'ticketId',history.story_id,'ticketTitle',history.ticket_title,'finalEstimate',history.final_estimate,'average',history.average,'minEstimate',history.min_estimate,'maxEstimate',history.max_estimate,'consensus',history.consensus,'voterCount',history.voter_count,'deckType',history.deck_type,'createdAt',history.created_at) order by history.created_at desc) from public.estimation_history history where history.room_id=target_room.id),'[]'::jsonb));
end; $$;

revoke all on function public.require_facilitator(text) from public,anon,authenticated;
revoke all on function public.start_room_timer(text,integer) from public,anon,authenticated;
revoke all on function public.set_room_timer_preferences(text,boolean,integer) from public,anon,authenticated;
revoke all on function public.pause_room_timer(text) from public,anon,authenticated;
revoke all on function public.resume_room_timer(text) from public,anon,authenticated;
revoke all on function public.reset_room_timer(text) from public,anon,authenticated;
grant execute on function public.start_room_timer(text,integer) to authenticated;
grant execute on function public.set_room_timer_preferences(text,boolean,integer) to authenticated;
grant execute on function public.pause_room_timer(text) to authenticated;
grant execute on function public.resume_room_timer(text) to authenticated;
grant execute on function public.reset_room_timer(text) to authenticated;
revoke all on function public.get_room_state(text) from public,anon,authenticated;
grant execute on function public.get_room_state(text) to authenticated;
