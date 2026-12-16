begin;

create extension if not exists pgtap with schema extensions;
select plan(4);

select is_definer('private', 'check_request', array[]::text[], 'pre-request check is security definer');
select ok(has_function_privilege('authenticator', 'private.check_request()', 'EXECUTE'), 'authenticator can run pre-request checks');
select ok(has_function_privilege('anon', 'private.check_request()', 'EXECUTE'), 'anon requests can run the private pre-request hook');
select ok(not has_function_privilege('authenticated', 'private.enforce_rate_limit(text,text,integer,integer)', 'EXECUTE'), 'rate-limit mutation is private');

select * from finish();
rollback;
