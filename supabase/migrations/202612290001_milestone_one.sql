create table public.github_connections (
  student_id uuid primary key references auth.users(id) on delete cascade,
  github_id bigint not null check (github_id > 0),
  login text not null check (length(login) between 1 and 100),
  last_synced_at timestamptz,
  sync_claim uuid,
  sync_expires_at timestamptz,
  check ((sync_claim is null) = (sync_expires_at is null))
);

create table public.github_repositories (
  student_id uuid not null references public.github_connections(student_id) on delete cascade,
  github_id bigint not null check (github_id > 0),
  name text not null check (length(name) between 1 and 100),
  url text not null check (url like 'https://github.com/%'),
  description text,
  primary key (student_id, github_id)
);

alter table public.github_connections enable row level security;
alter table public.github_repositories enable row level security;

revoke all on public.github_connections, public.github_repositories from public, anon, authenticated;
grant select (student_id, github_id, login, last_synced_at) on public.github_connections to authenticated;
grant select on public.github_repositories to authenticated;
grant select, insert, update on public.github_connections to service_role;

create policy read_own_github_connection on public.github_connections
  for select to authenticated using ((select auth.uid()) = student_id);
create policy read_own_github_repositories on public.github_repositories
  for select to authenticated using ((select auth.uid()) = student_id);

create function public.link_github_account(p_student uuid, p_github_id bigint, p_login text)
returns boolean
language sql security definer set search_path = ''
as $$
  with linked as (
    insert into public.github_connections as existing (student_id, github_id, login)
    values (p_student, p_github_id, p_login)
    on conflict (student_id) do update set login = excluded.login
      where existing.github_id = excluded.github_id
    returning student_id
  )
  select exists(select 1 from linked);
$$;

create function public.claim_github_sync(p_student uuid, p_claim uuid)
returns bigint
language sql security definer set search_path = ''
as $$
  update public.github_connections
  set sync_claim = p_claim, sync_expires_at = clock_timestamp() + interval '90 seconds'
  where student_id = p_student
    and (sync_expires_at is null or sync_expires_at <= clock_timestamp())
  returning github_id;
$$;

create function public.finish_github_sync(p_student uuid, p_claim uuid, p_login text, p_repos jsonb)
returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  perform 1 from public.github_connections
    where student_id = p_student for update;
  if not exists (
    select 1 from public.github_connections
    where student_id = p_student and sync_claim = p_claim and sync_expires_at > clock_timestamp()
  ) then
    return false;
  end if;

  insert into public.github_repositories (student_id, github_id, name, url, description)
  select p_student, repo.id, repo.name, repo.url, repo.description
  from jsonb_to_recordset(p_repos) as repo(id bigint, name text, url text, description text)
  on conflict (student_id, github_id) do update
    set name = excluded.name, url = excluded.url, description = excluded.description;

  delete from public.github_repositories
  where student_id = p_student and not exists (
    select 1 from jsonb_to_recordset(p_repos) as repo(id bigint)
    where repo.id = github_repositories.github_id
  );

  update public.github_connections
  set last_synced_at = clock_timestamp(), login = p_login, sync_claim = null, sync_expires_at = null
  where student_id = p_student;
  return true;
end;
$$;

revoke all on function public.link_github_account(uuid, bigint, text) from public, anon, authenticated;
revoke all on function public.claim_github_sync(uuid, uuid) from public, anon, authenticated;
revoke all on function public.finish_github_sync(uuid, uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.link_github_account(uuid, bigint, text) to service_role;
grant execute on function public.claim_github_sync(uuid, uuid) to service_role;
grant execute on function public.finish_github_sync(uuid, uuid, text, jsonb) to service_role;
