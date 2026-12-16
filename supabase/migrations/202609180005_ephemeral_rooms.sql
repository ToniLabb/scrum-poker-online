-- Ephemeral room lifecycle:
--   * Clients heartbeat every 45 seconds.
--   * A room is considered empty after 2 minutes without a heartbeat.
--   * Empty rooms have a 1-hour reconnection grace period.
--   * Any room inactive for 24 hours is removed as a hard safety limit.

alter table public.rooms
  add column if not exists last_activity_at timestamptz not null default now(),
  add column if not exists empty_since timestamptz;

update public.rooms
set last_activity_at = greatest(created_at, coalesce((
  select max(event.created_at)
  from public.room_events as event
  where event.room_id = rooms.id
), created_at)),
    expires_at = now() + interval '24 hours';

alter table public.rooms
  alter column expires_at set default now() + interval '24 hours';

create index if not exists rooms_last_activity_idx on public.rooms(last_activity_at);
create index if not exists rooms_empty_since_idx on public.rooms(empty_since) where empty_since is not null;
create index if not exists room_members_presence_idx on public.room_members(room_id, last_seen_at desc);

-- Every state-changing command already calls emit_room_event, so this is the
-- central place to extend the inactivity deadline without duplicating updates.
create or replace function public.emit_room_event(target_room_id uuid, event_name text, actor_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare next_version bigint;
begin
  update public.rooms as room
  set version = room.version + 1,
      last_activity_at = now(),
      empty_since = null,
      expires_at = now() + interval '24 hours'
  where room.id = target_room_id
  returning room.version into next_version;

  insert into public.room_events(room_id, event_type, actor_member_id, version)
  values (target_room_id, event_name, actor_id, next_version);
end;
$$;

create or replace function public.touch_room_presence(room_code_input text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_room_id uuid;
  actor_id uuid;
begin
  if auth.uid() is null then raise exception 'UNAUTHENTICATED'; end if;

  select room.id into target_room_id
  from public.rooms as room
  where room.code = upper(room_code_input)
    and room.status = 'open'
    and room.expires_at > now();
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;

  update public.room_members as member
  set last_seen_at = now()
  where member.room_id = target_room_id and member.user_id = auth.uid()
  returning member.id into actor_id;
  if not found then raise exception 'NOT_MEMBER'; end if;

  update public.rooms as room
  set last_activity_at = now(),
      empty_since = null,
      expires_at = now() + interval '24 hours'
  where room.id = target_room_id;
end;
$$;

create or replace function public.leave_room(room_code_input text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_room public.rooms;
  actor public.room_members;
  successor public.room_members;
begin
  if auth.uid() is null then raise exception 'UNAUTHENTICATED'; end if;

  select room.* into target_room
  from public.rooms as room
  where room.code = upper(room_code_input)
  for update;
  if not found then return; end if;

  select member.* into actor
  from public.room_members as member
  where member.room_id = target_room.id and member.user_id = auth.uid();
  if not found then return; end if;

  delete from public.room_members as member where member.id = actor.id;

  select member.* into successor
  from public.room_members as member
  where member.room_id = target_room.id
  order by
    case member.role when 'moderator' then 0 when 'voter' then 1 else 2 end,
    member.joined_at
  limit 1;

  if successor.id is null then
    update public.rooms as room
    set empty_since = coalesce(room.empty_since, now()),
        last_activity_at = now(),
        expires_at = now() + interval '24 hours'
    where room.id = target_room.id;
  else
    if actor.role = 'host' then
      update public.room_members as member set role = 'host' where member.id = successor.id;
      update public.rooms as room set host_user_id = successor.user_id where room.id = target_room.id;
    end if;
    perform public.emit_room_event(target_room.id, 'member_left', successor.id);
  end if;
end;
$$;

revoke all on function public.touch_room_presence(text) from public, anon, authenticated;
revoke all on function public.leave_room(text) from public, anon, authenticated;
grant execute on function public.touch_room_presence(text) to authenticated;
grant execute on function public.leave_room(text) to authenticated;

create or replace function private.cleanup_expired_scrum_poker_data(
  room_batch_size integer default 1000,
  user_batch_size integer default 1000
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  deleted_rooms integer := 0;
  deleted_users integer := 0;
  deleted_cron_logs integer := 0;
begin
  if room_batch_size not between 1 and 5000
    or user_batch_size not between 1 and 5000 then
    raise exception 'INVALID_BATCH_SIZE';
  end if;

  -- Mark rooms without a recent heartbeat as empty. A later heartbeat clears
  -- empty_since, allowing users to reconnect during the grace period.
  update public.rooms as room
  set empty_since = coalesce(room.empty_since, now())
  where room.status = 'open'
    and room.empty_since is null
    and not exists (
      select 1 from public.room_members as member
      where member.room_id = room.id
        and member.last_seen_at > now() - interval '2 minutes'
    );

  with expired_rooms as (
    select room.id
    from public.rooms as room
    where room.last_activity_at < now() - interval '24 hours'
       or room.expires_at < now()
       or room.empty_since < now() - interval '1 hour'
    order by coalesce(room.empty_since, room.last_activity_at)
    limit room_batch_size
    for update skip locked
  )
  delete from public.rooms as room
  using expired_rooms
  where room.id = expired_rooms.id;
  get diagnostics deleted_rooms = row_count;

  with orphaned_users as (
    select auth_user.id
    from auth.users as auth_user
    where auth_user.is_anonymous is true
      and auth_user.created_at < now() - interval '7 days'
      and not exists (select 1 from public.room_members as member where member.user_id = auth_user.id)
      and not exists (select 1 from public.rooms as room where room.host_user_id = auth_user.id)
    order by auth_user.created_at
    limit user_batch_size
    for update skip locked
  )
  delete from auth.users as auth_user
  using orphaned_users
  where auth_user.id = orphaned_users.id;
  get diagnostics deleted_users = row_count;

  delete from cron.job_run_details where end_time < now() - interval '30 days';
  get diagnostics deleted_cron_logs = row_count;

  return jsonb_build_object(
    'rooms_deleted', deleted_rooms,
    'anonymous_users_deleted', deleted_users,
    'cron_logs_deleted', deleted_cron_logs,
    'finished_at', now()
  );
end;
$$;

revoke all on function private.cleanup_expired_scrum_poker_data(integer, integer)
  from public, anon, authenticated;

select cron.unschedule(jobid)
from cron.job
where jobname = 'scrum-poker-hourly-retention';

select cron.schedule(
  'scrum-poker-presence-cleanup',
  '*/5 * * * *',
  $cron$select private.cleanup_expired_scrum_poker_data(1000, 1000);$cron$
);
