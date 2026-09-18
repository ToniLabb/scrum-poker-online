-- Anonymous Auth users assume the `authenticated` Postgres role.
-- The unauthenticated `anon` role must not execute privileged RPC functions.

-- PostgreSQL grants EXECUTE on new functions to PUBLIC by default. Remove that
-- inherited access from every existing function, then allowlist only the RPCs
-- used by authenticated (including anonymous-auth) users.
revoke execute on all functions in schema public from public, anon, authenticated;

grant execute on function public.is_room_member(uuid) to authenticated;
grant execute on function public.create_room(text, text) to authenticated;
grant execute on function public.join_room(text, text, public.member_role) to authenticated;
grant execute on function public.start_quick_round(text) to authenticated;
grant execute on function public.set_active_story(text, text, text) to authenticated;
grant execute on function public.submit_vote(text, text) to authenticated;
grant execute on function public.reveal_round(text) to authenticated;
grant execute on function public.reset_round(text) to authenticated;
grant execute on function public.get_room_state(text) to authenticated;

-- Prevent the same implicit PUBLIC grant on functions created by future
-- migrations. Future callable RPCs must receive an explicit GRANT.
alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated;

-- SECURITY DEFINER functions must not resolve objects through a writable
-- schema. All relations in these functions are schema-qualified already.
alter function public.is_room_member(uuid) set search_path = '';
alter function public.current_member(uuid) set search_path = '';
alter function public.emit_room_event(uuid, text, uuid) set search_path = '';
alter function public.create_room(text, text) set search_path = '';
alter function public.join_room(text, text, public.member_role) set search_path = '';
alter function public.start_quick_round(text) set search_path = '';
alter function public.set_active_story(text, text, text) set search_path = '';
alter function public.submit_vote(text, text) set search_path = '';
alter function public.reveal_round(text) set search_path = '';
alter function public.reset_round(text) set search_path = '';
alter function public.get_room_state(text) set search_path = '';
