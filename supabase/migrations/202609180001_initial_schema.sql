create extension if not exists pgcrypto;

create type public.room_status as enum ('open', 'closed');
create type public.member_role as enum ('host', 'moderator', 'voter', 'spectator');
create type public.story_status as enum ('estimating', 'estimated', 'skipped');
create type public.round_status as enum ('voting', 'revealed', 'closed');

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  name text not null default 'Planning session' check (char_length(name) between 1 and 80),
  host_user_id uuid not null references auth.users(id) on delete cascade,
  active_story_id uuid,
  current_round_id uuid,
  deck jsonb not null default '["0", "1", "2", "3", "5", "8", "13", "21", "?", "coffee"]'::jsonb,
  status public.room_status not null default 'open',
  version bigint not null default 1,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days'
);

create table public.room_members (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  role public.member_role not null default 'voter',
  joined_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  unique (room_id, user_id)
);

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  description text check (description is null or char_length(description) <= 2000),
  final_estimate text,
  status public.story_status not null default 'estimating',
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.rounds (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  story_id uuid references public.stories(id) on delete cascade,
  sequence integer not null,
  status public.round_status not null default 'voting',
  started_at timestamptz not null default now(),
  revealed_at timestamptz,
  closed_at timestamptz,
  unique (room_id, sequence)
);

create unique index one_open_round_per_room
  on public.rounds(room_id)
  where status in ('voting', 'revealed');

create table public.votes (
  round_id uuid not null references public.rounds(id) on delete cascade,
  member_id uuid not null references public.room_members(id) on delete cascade,
  card_key text not null check (char_length(card_key) between 1 and 8),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (round_id, member_id)
);

create table public.room_events (
  id bigint generated always as identity primary key,
  room_id uuid not null references public.rooms(id) on delete cascade,
  event_type text not null,
  actor_member_id uuid references public.room_members(id) on delete set null,
  version bigint not null,
  created_at timestamptz not null default now()
);

alter table public.rooms
  add constraint rooms_active_story_fk foreign key (active_story_id) references public.stories(id) on delete set null,
  add constraint rooms_current_round_fk foreign key (current_round_id) references public.rounds(id) on delete set null;

create index rooms_expires_at_idx on public.rooms(expires_at);
create index room_members_room_idx on public.room_members(room_id);
create index room_members_user_idx on public.room_members(user_id);
create index rooms_host_user_idx on public.rooms(host_user_id);
create index stories_room_position_idx on public.stories(room_id, position);
create index rounds_room_sequence_idx on public.rounds(room_id, sequence desc);
create index room_events_room_id_idx on public.room_events(room_id, id desc);

alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.stories enable row level security;
alter table public.rounds enable row level security;
alter table public.votes enable row level security;
alter table public.room_events enable row level security;

create or replace function public.is_room_member(target_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.room_members
    where room_id = target_room_id and user_id = auth.uid()
  );
$$;

create policy "members can receive their room events"
on public.room_events for select to authenticated
using (public.is_room_member(room_id));

create or replace function public.current_member(target_room_id uuid)
returns public.room_members
language sql
stable
security definer
set search_path = public
as $$
  select * from public.room_members
  where room_id = target_room_id and user_id = auth.uid()
  limit 1;
$$;

create or replace function public.emit_room_event(target_room_id uuid, event_name text, actor_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare next_version bigint;
begin
  update public.rooms set version = version + 1 where id = target_room_id returning version into next_version;
  insert into public.room_events(room_id, event_type, actor_member_id, version)
  values (target_room_id, event_name, actor_id, next_version);
end;
$$;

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

create or replace function public.join_room(room_code_input text, display_name_input text, role_input public.member_role default 'voter')
returns void
language plpgsql
security definer
set search_path = public
as $$
declare target_room public.rooms;
declare joined_member public.room_members;
begin
  if auth.uid() is null then raise exception 'UNAUTHENTICATED'; end if;
  if role_input not in ('voter', 'spectator') then raise exception 'INVALID_ROLE'; end if;
  if char_length(trim(display_name_input)) not between 1 and 40 then raise exception 'INVALID_NAME'; end if;

  select * into target_room from public.rooms
  where code = upper(room_code_input) and status = 'open' and expires_at > now();
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  if (select count(*) from public.room_members where room_id = target_room.id) >= 50 then raise exception 'ROOM_FULL'; end if;

  insert into public.room_members(room_id, user_id, display_name, role)
  values (target_room.id, auth.uid(), trim(display_name_input), role_input)
  on conflict (room_id, user_id) do update
    set display_name = excluded.display_name, last_seen_at = now()
  returning * into joined_member;

  perform public.emit_room_event(target_room.id, 'member_joined', joined_member.id);
end;
$$;

create or replace function public.set_active_story(room_code_input text, title_input text, description_input text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare target_room public.rooms;
declare actor public.room_members;
declare new_story public.stories;
declare new_round public.rounds;
declare next_sequence integer;
begin
  select * into target_room from public.rooms where code = upper(room_code_input) for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  select * into actor from public.room_members where room_id = target_room.id and user_id = auth.uid();
  if not found then raise exception 'NOT_MEMBER'; end if;
  if actor.role not in ('host', 'moderator') then raise exception 'FORBIDDEN'; end if;
  if char_length(trim(title_input)) not between 1 and 180 then raise exception 'INVALID_STORY'; end if;

  update public.rounds set status = 'closed', closed_at = now()
  where room_id = target_room.id and status in ('voting', 'revealed');
  update public.stories set status = 'estimated'
  where id = target_room.active_story_id and status = 'estimating';

  select coalesce(max(sequence), 0) + 1 into next_sequence from public.rounds where room_id = target_room.id;
  insert into public.stories(room_id, title, description, position)
  values (target_room.id, trim(title_input), nullif(trim(description_input), ''), next_sequence)
  returning * into new_story;
  insert into public.rounds(room_id, story_id, sequence)
  values (target_room.id, new_story.id, next_sequence)
  returning * into new_round;
  update public.rooms set active_story_id = new_story.id, current_round_id = new_round.id where id = target_room.id;
  perform public.emit_room_event(target_room.id, 'active_story_changed', actor.id);
end;
$$;

create or replace function public.submit_vote(room_code_input text, card_input text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare target_room public.rooms;
declare actor public.room_members;
declare active_round public.rounds;
begin
  select * into target_room from public.rooms where code = upper(room_code_input) and status = 'open';
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  select * into actor from public.room_members where room_id = target_room.id and user_id = auth.uid();
  if not found or actor.role = 'spectator' then raise exception 'FORBIDDEN'; end if;
  select * into active_round from public.rounds where id = target_room.current_round_id and status = 'voting';
  if not found then raise exception 'ROUND_NOT_OPEN'; end if;
  if not (target_room.deck ? card_input) then raise exception 'INVALID_CARD'; end if;

  insert into public.votes(round_id, member_id, card_key)
  values (active_round.id, actor.id, card_input)
  on conflict (round_id, member_id) do update set card_key = excluded.card_key, updated_at = now();
  perform public.emit_room_event(target_room.id, 'vote_changed', actor.id);
end;
$$;

create or replace function public.reveal_round(room_code_input text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare target_room public.rooms;
declare actor public.room_members;
begin
  select * into target_room from public.rooms where code = upper(room_code_input) for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  select * into actor from public.room_members where room_id = target_room.id and user_id = auth.uid();
  if not found then raise exception 'NOT_MEMBER'; end if;
  if actor.role not in ('host', 'moderator') then raise exception 'FORBIDDEN'; end if;
  update public.rounds set status = 'revealed', revealed_at = now()
  where id = target_room.current_round_id and status = 'voting';
  if not found then raise exception 'ROUND_NOT_OPEN'; end if;
  perform public.emit_room_event(target_room.id, 'round_revealed', actor.id);
end;
$$;

create or replace function public.reset_round(room_code_input text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare target_room public.rooms;
declare actor public.room_members;
begin
  select * into target_room from public.rooms where code = upper(room_code_input) for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  select * into actor from public.room_members where room_id = target_room.id and user_id = auth.uid();
  if not found then raise exception 'NOT_MEMBER'; end if;
  if actor.role not in ('host', 'moderator') then raise exception 'FORBIDDEN'; end if;
  delete from public.votes where round_id = target_room.current_round_id;
  update public.rounds set status = 'voting', revealed_at = null where id = target_room.current_round_id;
  perform public.emit_room_event(target_room.id, 'round_reset', actor.id);
end;
$$;

create or replace function public.get_room_state(room_code_input text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare target_room public.rooms;
declare actor public.room_members;
declare active_round public.rounds;
declare active_story public.stories;
begin
  if auth.uid() is null then raise exception 'UNAUTHENTICATED'; end if;
  select * into target_room from public.rooms where code = upper(room_code_input) and status = 'open' and expires_at > now();
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  select * into actor from public.room_members where room_id = target_room.id and user_id = auth.uid();
  if not found then raise exception 'NOT_MEMBER'; end if;
  select * into active_round from public.rounds where id = target_room.current_round_id;
  select * into active_story from public.stories where id = target_room.active_story_id;

  update public.room_members set last_seen_at = now() where id = actor.id;

  return jsonb_build_object(
    'id', target_room.id,
    'code', target_room.code,
    'name', target_room.name,
    'version', target_room.version,
    'currentUserId', auth.uid(),
    'currentMemberId', actor.id,
    'currentRole', actor.role,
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
      from public.room_members member
      left join public.votes vote on vote.member_id = member.id and vote.round_id = active_round.id
      where member.room_id = target_room.id
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated;

grant select on public.room_events to authenticated;
grant execute on function public.is_room_member(uuid) to authenticated;
grant execute on function public.create_room(text, text) to authenticated;
grant execute on function public.join_room(text, text, public.member_role) to authenticated;
grant execute on function public.start_quick_round(text) to authenticated;
grant execute on function public.set_active_story(text, text, text) to authenticated;
grant execute on function public.submit_vote(text, text) to authenticated;
grant execute on function public.reveal_round(text) to authenticated;
grant execute on function public.reset_round(text) to authenticated;
grant execute on function public.get_room_state(text) to authenticated;

alter publication supabase_realtime add table public.room_events;
