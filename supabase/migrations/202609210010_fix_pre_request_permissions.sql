-- db_pre_request runs after PostgREST switches to anon/authenticated. Keep the
-- hook outside the exposed API schema while granting only the execution it
-- needs to run for those request roles.
alter function public.check_request() set schema private;

revoke all on function private.check_request() from public, anon, authenticated, authenticator;
grant usage on schema private to anon, authenticated, authenticator;
grant execute on function private.check_request() to anon, authenticated, authenticator;

alter role authenticator set pgrst.db_pre_request = 'private.check_request';

notify pgrst, 'reload config';
notify pgrst, 'reload schema';
