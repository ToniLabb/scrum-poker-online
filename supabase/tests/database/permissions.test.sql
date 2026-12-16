begin;

create extension if not exists pgtap with schema extensions;
select plan(20);

select has_table('private', 'api_rate_limits', 'rate-limit storage exists outside the API schema');

select ok((select relrowsecurity from pg_class where oid = 'public.rooms'::regclass), 'rooms has RLS');
select ok((select relrowsecurity from pg_class where oid = 'public.room_members'::regclass), 'room_members has RLS');
select ok((select relrowsecurity from pg_class where oid = 'public.stories'::regclass), 'stories has RLS');
select ok((select relrowsecurity from pg_class where oid = 'public.rounds'::regclass), 'rounds has RLS');
select ok((select relrowsecurity from pg_class where oid = 'public.votes'::regclass), 'votes has RLS');
select ok((select relrowsecurity from pg_class where oid = 'public.estimation_history'::regclass), 'history has RLS');

select ok(not has_function_privilege('anon', 'public.create_room(text,text,text)', 'EXECUTE'), 'anon cannot create rooms');
select ok(has_function_privilege('authenticated', 'public.create_room(text,text,text)', 'EXECUTE'), 'authenticated users can create rooms');
select ok(has_function_privilege('authenticated', 'public.get_room_state(text)', 'EXECUTE'), 'authenticated users can read member room state');
select ok(has_function_privilege('authenticated', 'public.submit_vote(text,text)', 'EXECUTE'), 'authenticated users can submit votes');
select ok(has_function_privilege('authenticated', 'public.start_room_timer(text,integer)', 'EXECUTE'), 'authenticated facilitators can invoke timer RPC');

select ok(not has_function_privilege('authenticated', 'public.current_member(uuid)', 'EXECUTE'), 'current_member is internal');
select ok(not has_function_privilege('authenticated', 'public.emit_room_event(uuid,text,uuid)', 'EXECUTE'), 'emit_room_event is internal');
select ok(not has_function_privilege('authenticated', 'public.require_facilitator(text)', 'EXECUTE'), 'facilitator helper is internal');
select ok(not has_function_privilege('authenticated', 'public.record_revealed_estimation()', 'EXECUTE'), 'history trigger is internal');
select ok(not has_function_privilege('authenticated', 'public.reset_timer_on_new_round()', 'EXECUTE'), 'new-round trigger is internal');
select ok(not has_function_privilege('authenticated', 'public.reset_timer_on_round_restart()', 'EXECUTE'), 'round-restart trigger is internal');
select ok(not has_function_privilege('anon', 'public.record_revealed_estimation()', 'EXECUTE'), 'anon cannot execute trigger functions');

select ok(
  not has_table_privilege('authenticated', 'public.rooms', 'SELECT,INSERT,UPDATE,DELETE'),
  'authenticated users have no direct rooms table privileges'
);

select * from finish();
rollback;
