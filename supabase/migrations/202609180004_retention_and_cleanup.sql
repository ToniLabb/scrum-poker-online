-- Retention policy:
--   * Rooms and every dependent record live for 7 days.
--   * Orphaned anonymous Auth users are removed after 7 days.
--   * Cleanup runs hourly in bounded batches to avoid long locks.

create extension if not exists pg_cron with schema pg_catalog;

alter table public.rooms
  alter column expires_at set default now() + interval '7 days';

-- Bring rooms created under the previous 24-hour policy onto the new policy.
-- Never revive a room that is already closed.
update public.rooms
set expires_at = created_at + interval '7 days'
where status = 'open'
  and expires_at < created_at + interval '7 days';

-- Support the orphan checks without sequential scans as the user count grows.
create index if not exists room_members_user_idx on public.room_members(user_id);
create index if not exists rooms_host_user_idx on public.rooms(host_user_id);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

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

  -- Foreign keys with ON DELETE CASCADE remove room_members, stories,
  -- rounds, votes and room_events in the same transaction.
  with expired_rooms as (
    select id
    from public.rooms
    where expires_at < now()
    order by expires_at
    limit room_batch_size
    for update skip locked
  )
  delete from public.rooms as room
  using expired_rooms
  where room.id = expired_rooms.id;

  get diagnostics deleted_rooms = row_count;

  -- Supabase does not automatically remove anonymous Auth users. Only delete
  -- old anonymous identities that no longer own or belong to any room.
  with orphaned_users as (
    select auth_user.id
    from auth.users as auth_user
    where auth_user.is_anonymous is true
      and auth_user.created_at < now() - interval '7 days'
      and not exists (
        select 1
        from public.room_members as member
        where member.user_id = auth_user.id
      )
      and not exists (
        select 1
        from public.rooms as room
        where room.host_user_id = auth_user.id
      )
    order by auth_user.created_at
    limit user_batch_size
    for update skip locked
  )
  delete from auth.users as auth_user
  using orphaned_users
  where auth_user.id = orphaned_users.id;

  get diagnostics deleted_users = row_count;

  -- pg_cron records every execution. Keep one month for observability without
  -- allowing the job history itself to grow indefinitely.
  delete from cron.job_run_details
  where end_time < now() - interval '30 days';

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

-- A named pg_cron job is managed inside Postgres and needs no public RPC.
select cron.schedule(
  'scrum-poker-hourly-retention',
  '17 * * * *',
  $cron$select private.cleanup_expired_scrum_poker_data(1000, 1000);$cron$
);
