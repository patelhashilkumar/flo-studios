-- ==============================================================================
-- FLO STUDIOS: TIGHTEN ADMIN ACCESS AND LIMIT FORM SPAM
--
-- 1. hashilisbest@gmail.com becomes the only admin. An account needs both that address and the role
--    stored in app_metadata, which users cannot edit themselves. Every other account loses access.
-- 2. Public forms get length limits and rate limits, enforced by the database so they cannot be skipped.
--
-- Safe to run more than once. Run it while signed in to the Supabase dashboard, then sign out of the
-- admin page and back in so the new role is picked up.
-- ==============================================================================

begin;

-- Remove admin rights from every other account
update auth.users
set raw_app_meta_data = (raw_app_meta_data - 'role') - 'is_admin'
where lower(coalesce(email, '')) <> 'hashilisbest@gmail.com'
  and (raw_app_meta_data ->> 'role' in ('admin', 'studio_admin') or raw_app_meta_data ? 'is_admin');

update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "studio_admin", "is_admin": true}'::jsonb
where lower(email) = 'hashilisbest@gmail.com'
  and email_confirmed_at is not null;

create or replace function public.is_studio_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select
    (select auth.uid()) is not null
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    and lower(coalesce(((select auth.jwt()) ->> 'email'), '')) = 'hashilisbest@gmail.com'
    and coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'studio_admin';
$$;

-- Stop here, changing nothing, if this would leave the studio without an admin
do $$
begin
  if not exists (
    select 1 from auth.users
    where lower(email) = 'hashilisbest@gmail.com' and raw_app_meta_data ->> 'role' = 'studio_admin'
  ) then
    raise exception 'No confirmed account for hashilisbest@gmail.com was found, so nothing was changed.';
  end if;
end;
$$;

create or replace function public.guard_public_submission()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  body text := coalesce(to_jsonb(new) ->> 'message', to_jsonb(new) ->> 'notes', '');
  from_sender integer;
  from_everyone integer;
begin
  if length(new.name) > 200 or length(new.email) > 254 or length(body) > 10000 then
    raise exception 'Submission is too long' using errcode = 'check_violation';
  end if;
  if new.email !~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'Email address is not valid' using errcode = 'check_violation';
  end if;

  -- The visitor cannot choose the time, so the limits below cannot be dodged
  new.created_at := now();

  execute format('select count(*) from %I.%I where lower(email) = lower($1) and created_at > now() - interval ''1 hour''', tg_table_schema, tg_table_name)
    into from_sender using new.email;
  execute format('select count(*) from %I.%I where created_at > now() - interval ''1 hour''', tg_table_schema, tg_table_name)
    into from_everyone;

  if from_sender >= 5 or from_everyone >= 200 then
    raise exception 'Too many submissions, please try again later' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

revoke all on function public.guard_public_submission() from public, anon, authenticated;

drop trigger if exists guard_contact_inquiries on public.contact_inquiries;
create trigger guard_contact_inquiries
  before insert on public.contact_inquiries
  for each row execute function public.guard_public_submission();

drop trigger if exists guard_job_applications on public.job_applications;
create trigger guard_job_applications
  before insert on public.job_applications
  for each row execute function public.guard_public_submission();

create index if not exists idx_contact_inquiries_email on public.contact_inquiries (lower(email), created_at desc);
create index if not exists idx_job_applications_email on public.job_applications (lower(email), created_at desc);

commit;
