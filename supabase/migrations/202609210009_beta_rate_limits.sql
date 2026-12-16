-- Persistent beta rate limits enforced by PostgREST before exposed RPC calls.
-- Subjects are hashed so raw client IPs are not retained.
create table if not exists private.api_rate_limits (
  scope text not null,
  subject_hash bytea not null,
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0),
  primary key (scope, subject_hash, window_started_at)
);

revoke all on private.api_rate_limits from public, anon, authenticated;

create or replace function private.enforce_rate_limit(
  scope_input text,
  subject_input text,
  max_requests_input integer,
  window_seconds_input integer
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  bucket_start timestamptz;
  next_count integer;
begin
  if subject_input is null or subject_input = ''
    or max_requests_input not between 1 and 10000
    or window_seconds_input not between 1 and 86400 then
    raise exception 'INVALID_RATE_LIMIT';
  end if;

  bucket_start := to_timestamp(
    floor(extract(epoch from clock_timestamp()) / window_seconds_input) * window_seconds_input
  );

  insert into private.api_rate_limits(scope, subject_hash, window_started_at, request_count)
  values (
    scope_input,
    extensions.digest(subject_input, 'sha256'),
    bucket_start,
    1
  )
  on conflict (scope, subject_hash, window_started_at)
  do update set request_count = private.api_rate_limits.request_count + 1
  returning request_count into next_count;

  if next_count > max_requests_input then
    raise sqlstate 'PGRST' using
      message = json_build_object(
        'code', 'RATE_LIMITED',
        'message', 'Too many requests. Please try again shortly.'
      )::text,
      detail = json_build_object(
        'status', 429,
        'status_text', 'Too Many Requests'
      )::text;
  end if;
end;
$$;

create or replace function public.check_request()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  req_method text := current_setting('request.method', true);
  req_path text := trim(leading '/' from current_setting('request.path', true));
  headers jsonb := coalesce(nullif(current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
  jwt jsonb := coalesce(nullif(current_setting('request.jwt', true), '')::jsonb, '{}'::jsonb);
  client_ip text;
  user_id text;
begin
  if req_method is null or req_method in ('GET', 'HEAD', 'OPTIONS') then return; end if;

  client_ip := coalesce(
    nullif(split_part(headers->>'x-forwarded-for', ',', 1), ''),
    nullif(headers->>'cf-connecting-ip', ''),
    nullif(headers->>'x-real-ip', '')
  );
  user_id := coalesce(nullif(jwt->>'sub', ''), auth.uid()::text);
  client_ip := coalesce(client_ip, 'uid:' || coalesce(user_id, 'unauthenticated'));

  case
    when req_path = 'rpc/create_room' then
      perform private.enforce_rate_limit('create_room_ip', client_ip, 8, 3600);
      perform private.enforce_rate_limit('create_room_user', coalesce(user_id, client_ip), 5, 3600);
    when req_path = 'rpc/join_room' then
      perform private.enforce_rate_limit('join_room_ip', client_ip, 60, 600);
      perform private.enforce_rate_limit('join_room_user', coalesce(user_id, client_ip), 20, 600);
    when req_path = 'rpc/submit_vote' then
      perform private.enforce_rate_limit('vote_user', coalesce(user_id, client_ip), 120, 60);
    when req_path = 'rpc/touch_room_presence' then
      perform private.enforce_rate_limit('heartbeat_user', coalesce(user_id, client_ip), 12, 300);
    when req_path in (
      'rpc/reveal_round',
      'rpc/reset_round',
      'rpc/start_quick_round',
      'rpc/set_active_story',
      'rpc/set_auto_reveal',
      'rpc/set_room_timer_preferences',
      'rpc/start_room_timer',
      'rpc/pause_room_timer',
      'rpc/resume_room_timer',
      'rpc/reset_room_timer'
    ) then
      perform private.enforce_rate_limit('room_command_user', coalesce(user_id, client_ip), 60, 60);
    else
      return;
  end case;
end;
$$;

revoke all on function private.enforce_rate_limit(text, text, integer, integer)
  from public, anon, authenticated;
revoke all on function public.check_request() from public, anon, authenticated;
grant execute on function public.check_request() to authenticator;

-- Ensure beta databases created from the earlier timer migration also reset
-- the timer when an existing revealed round is opened for voting again.
create or replace function public.reset_timer_on_round_restart()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.status = 'revealed' and new.status = 'voting' then
    update public.rooms
    set timer_status = 'idle',
        timer_started_at = null,
        timer_remaining_ms = timer_duration_ms
    where id = new.room_id;
  end if;
  return new;
end;
$$;

drop trigger if exists reset_timer_on_round_restart_trigger on public.rounds;
create trigger reset_timer_on_round_restart_trigger
after update of status on public.rounds
for each row execute function public.reset_timer_on_round_restart();

-- Internal helpers and trigger functions are never API endpoints. Some beta
-- databases applied an earlier timer migration without every trigger helper,
-- so keep these revokes compatible with both schema states.
do $$
begin
  if to_regprocedure('public.current_member(uuid)') is not null then
    execute 'revoke execute on function public.current_member(uuid) from public, anon, authenticated';
  end if;
  if to_regprocedure('public.emit_room_event(uuid,text,uuid)') is not null then
    execute 'revoke execute on function public.emit_room_event(uuid,text,uuid) from public, anon, authenticated';
  end if;
  if to_regprocedure('public.require_facilitator(text)') is not null then
    execute 'revoke execute on function public.require_facilitator(text) from public, anon, authenticated';
  end if;
  if to_regprocedure('public.record_revealed_estimation()') is not null then
    execute 'revoke execute on function public.record_revealed_estimation() from public, anon, authenticated';
  end if;
  if to_regprocedure('public.reset_timer_on_new_round()') is not null then
    execute 'revoke execute on function public.reset_timer_on_new_round() from public, anon, authenticated';
  end if;
  if to_regprocedure('public.reset_timer_on_round_restart()') is not null then
    execute 'revoke execute on function public.reset_timer_on_round_restart() from public, anon, authenticated';
  end if;
end;
$$;

alter role authenticator set pgrst.db_pre_request = 'public.check_request';

select cron.unschedule(jobid)
from cron.job
where jobname = 'scrum-poker-rate-limit-cleanup';

select cron.schedule(
  'scrum-poker-rate-limit-cleanup',
  '17 * * * *',
  $cron$delete from private.api_rate_limits where window_started_at < now() - interval '2 hours';$cron$
);

notify pgrst, 'reload config';
notify pgrst, 'reload schema';
