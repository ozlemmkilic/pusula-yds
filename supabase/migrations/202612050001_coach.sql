-- Apply with Supabase CLI: supabase db push. No service-role key in the client.
begin;
create table public.users (id uuid primary key references auth.users(id) on delete cascade);
alter table public.users enable row level security;
create policy own_user on public.users for all to authenticated using (id=auth.uid()) with check (id=auth.uid());

create table public.topics (id text primary key, data jsonb not null);
create table public.topic_prerequisites (topic_id text references public.topics(id), prerequisite_id text references public.topics(id), primary key(topic_id,prerequisite_id));
create table public.resources (id text primary key, data jsonb not null);
create table public.questions (id text primary key, data jsonb not null);
create table public.exams (id text primary key, data jsonb not null);
do $$ declare tab text; begin
 foreach tab in array array['topics','topic_prerequisites','resources','questions','exams'] loop
  execute format('alter table public.%I enable row level security',tab);
  execute format('create policy catalog_read on public.%I for select to authenticated using (true)',tab);
  execute format('grant select on public.%I to authenticated',tab);
  execute format('revoke insert,update,delete on public.%I from anon,authenticated',tab);
 end loop;
end $$;

-- User-owned read models; the atomic state RPC materializes the same records.
-- All child identifiers are composite with user_id to prevent cross-owner links.
do $$ declare tab text; begin
 foreach tab in array array['user_profiles','study_preferences','user_resources','study_plans','daily_tasks','task_completions','vocabulary','vocabulary_reviews','exam_attempts','exam_answers','mistake_notebook','topic_mastery','revision_schedule','weekly_reports'] loop
  execute format('create table public.%I (user_id uuid not null references auth.users(id) on delete cascade, id text not null, data jsonb not null, primary key(user_id,id))',tab);
  execute format('alter table public.%I enable row level security',tab);
  execute format('create policy owner_only on public.%I for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid())',tab);
  execute format('grant select,insert,update,delete on public.%I to authenticated',tab);
 end loop;
end $$;
create table public.app_states (
 user_id uuid primary key references auth.users(id) on delete cascade,
 data jsonb not null check (data->>'version'='1'),
 revision bigint not null default 1,
 updated_at timestamptz not null default now()
);
alter table public.app_states enable row level security;
create policy owner_state on public.app_states for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
grant select,insert,update on public.app_states to authenticated;
grant select,insert,update,delete on public.users to authenticated;

create function public.save_coach_state(payload jsonb,expected_revision bigint)
returns bigint language plpgsql security invoker set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); rev bigint; item jsonb; k text; val jsonb; tab text;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if payload->>'version' is distinct from '1' or jsonb_typeof(payload->'completions') is distinct from 'array' or jsonb_typeof(payload->'tasks') is distinct from 'array' or payload->>'demo' is distinct from 'false' then raise exception 'Invalid state'; end if;
 insert into public.users(id) values(uid) on conflict do nothing;
 if expected_revision=0 then
  insert into public.app_states(user_id,data,revision) values(uid,payload,1) on conflict do nothing returning revision into rev;
 else
  update public.app_states set data=payload,revision=revision+1,updated_at=now() where user_id=uid and revision=expected_revision returning revision into rev;
 end if;
 if rev is null then raise exception 'Başka bir sekmede değişiklik var. Sayfayı yenileyin.' using errcode='40001'; end if;
 -- Transaction rolls back both snapshot and projections on any failure.
 foreach tab in array array['user_profiles','study_preferences','user_resources','study_plans','daily_tasks','task_completions','vocabulary','vocabulary_reviews','exam_attempts','exam_answers','mistake_notebook','topic_mastery','revision_schedule','weekly_reports'] loop
  execute format('delete from public.%I where user_id=$1',tab) using uid;
 end loop;
 if payload->'profile'<>'null'::jsonb then
  insert into public.user_profiles values(uid,'profile',payload->'profile');
  insert into public.study_preferences values(uid,'preferences',jsonb_build_object('days',payload->'profile'->'days','minutes',payload->'profile'->'minutes'));
 end if;
 insert into public.study_plans values(uid,'adaptive-v1',jsonb_build_object('version',rev,'updated_at',now()));
 for item in select * from jsonb_array_elements(payload->'tasks') loop insert into public.daily_tasks values(uid,item->>'id',item); end loop;
 for item in select * from jsonb_array_elements(payload->'completions') loop insert into public.task_completions values(uid,item->'task'->>'id',item); end loop;
 for item in select * from jsonb_array_elements(payload->'resources') loop insert into public.user_resources values(uid,item->>'id',item); end loop;
 for item in select * from jsonb_array_elements(payload->'words') loop
  insert into public.vocabulary values(uid,item->>'id',item);
  insert into public.vocabulary_reviews values(uid,item->>'id',jsonb_build_object('stage',item->'stage','due',item->'due','reviews',item->'reviews'));
 end loop;
 for item in select * from jsonb_array_elements(payload->'attempts') loop
  insert into public.exam_attempts values(uid,item->>'id',item);
  insert into public.exam_answers(user_id,id,data) select uid,(item->>'id')||':'||ordinality::text,value from jsonb_array_elements(item->'rows') with ordinality;
 end loop;
 for item in select * from jsonb_array_elements(payload->'mistakes') loop insert into public.mistake_notebook values(uid,item->>'id',item); end loop;
 for k,val in select * from jsonb_each(payload->'mastery') loop
  insert into public.topic_mastery values(uid,k,val);
  insert into public.revision_schedule values(uid,k,jsonb_build_object('stage',val->'stage','due',val->'due'));
 end loop;
 if payload ? 'weeklyReport' then insert into public.weekly_reports values(uid,to_char(current_date,'IYYY-IW'),payload->'weeklyReport'); end if;
 return rev;
end $$;
revoke all on function public.save_coach_state(jsonb,bigint) from public,anon;
grant execute on function public.save_coach_state(jsonb,bigint) to authenticated;
commit;
