-- The timer opt-in flag was added after the first timer migration had already
-- been applied in some environments. Keep this upgrade safe for both states.
alter table public.rooms
  add column if not exists timer_enabled boolean not null default false;

notify pgrst, 'reload schema';
