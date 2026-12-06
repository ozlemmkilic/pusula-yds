-- Run after migration with `supabase test db`. Transaction rolls back fixtures.
begin;
create extension if not exists pgtap with schema extensions;
select plan(7);
insert into auth.users(id,email) values
 ('11111111-1111-4111-8111-111111111111','a@example.test'),
 ('22222222-2222-4222-8222-222222222222','b@example.test');
insert into public.app_states values
 ('11111111-1111-4111-8111-111111111111','{"version":1}',1,now()),
 ('22222222-2222-4222-8222-222222222222','{"version":1}',1,now());
insert into public.mistake_notebook values
 ('11111111-1111-4111-8111-111111111111','a','{}'),
 ('22222222-2222-4222-8222-222222222222','b','{}');
set local role authenticated;
set local request.jwt.claim.sub='11111111-1111-4111-8111-111111111111';
select is((select count(*)::integer from public.app_states),1,'only own state is visible');
select is((select count(*)::integer from public.mistake_notebook),1,'only own mistakes visible');
select is((select count(*)::integer from public.app_states where user_id='22222222-2222-4222-8222-222222222222'),0,'explicit other user lookup is empty');
select throws_ok($$insert into public.user_profiles values('22222222-2222-4222-8222-222222222222','forged','{}')$$,'42501',null,'cannot insert other owner');
select throws_ok($$insert into public.topics values('forged','{}')$$,'42501',null,'cannot overwrite shared catalog');
select throws_ok($$select public.save_coach_state('{"version":1,"demo":false,"tasks":[],"completions":[]}',99)$$,'40001',null,'stale revision cannot overwrite state');
reset role;
select is((select revision::integer from public.app_states where user_id='11111111-1111-4111-8111-111111111111'),1,'failed save is atomic');
select * from finish();
rollback;
