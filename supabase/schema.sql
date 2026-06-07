create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

do $$
begin
  create type public.user_role as enum ('agency_admin', 'client');
exception when duplicate_object then null;
end $$;

do $$
begin
  create type public.project_status as enum (
    'Draft',
    'Waiting for Approval',
    'Revision Requested',
    'Approved',
    'Scheduled',
    'Published'
  );
exception when duplicate_object then null;
end $$;

do $$
begin
  create type public.design_decision as enum ('pending', 'approved', 'revision_requested');
exception when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role public.user_role not null default 'agency_admin',
  company_name text,
  avatar_url text,
  default_project_status public.project_status not null default 'Draft',
  default_portal_message text not null default 'Please review the latest designs and leave feedback.',
  notify_client_comments boolean not null default true,
  notify_approval_updates boolean not null default true,
  notify_revision_requests boolean not null default true,
  compact_ui boolean not null default false,
  auto_open_portal_links boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.clients (
  id uuid primary key default uuid_generate_v4(),
  agency_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  contact_name text not null,
  email text not null,
  portal_token text not null unique default encode(gen_random_bytes(24), 'hex'),
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default uuid_generate_v4(),
  agency_id uuid not null references public.profiles(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  share_token text not null unique default encode(gen_random_bytes(24), 'hex'),
  name text not null,
  brief text not null default '',
  notes text not null default '',
  status public.project_status not null default 'Draft',
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.designs (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid not null references public.projects(id) on delete cascade,
  agency_id uuid not null references public.profiles(id) on delete cascade,
  file_path text not null,
  file_name text not null,
  public_url text,
  content_type text,
  file_size bigint,
  version int not null default 1,
  decision public.design_decision not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid not null references public.projects(id) on delete cascade,
  design_id uuid references public.designs(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  body text not null,
  is_client_visible boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default uuid_generate_v4(),
  agency_id uuid not null references public.profiles(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  design_id uuid references public.designs(id) on delete cascade,
  type text not null check (type in ('client_comment', 'client_approved', 'client_revision')),
  title text not null,
  body text not null default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.projects add column if not exists share_token text;
update public.projects
set share_token = encode(gen_random_bytes(24), 'hex')
where share_token is null;
alter table public.projects alter column share_token set default encode(gen_random_bytes(24), 'hex');
alter table public.projects alter column share_token set not null;

alter table public.designs add column if not exists content_type text;
alter table public.designs add column if not exists file_size bigint;

alter table public.profiles add column if not exists default_project_status public.project_status not null default 'Draft';
alter table public.profiles add column if not exists default_portal_message text not null default 'Please review the latest designs and leave feedback.';
alter table public.profiles add column if not exists notify_client_comments boolean not null default true;
alter table public.profiles add column if not exists notify_approval_updates boolean not null default true;
alter table public.profiles add column if not exists notify_revision_requests boolean not null default true;
alter table public.profiles add column if not exists compact_ui boolean not null default false;
alter table public.profiles add column if not exists auto_open_portal_links boolean not null default true;

create unique index if not exists projects_share_token_key on public.projects(share_token);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role, company_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    'agency_admin',
    new.raw_user_meta_data ->> 'company_name'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_touch_updated_at on public.projects;
create trigger projects_touch_updated_at
before update on public.projects
for each row execute function public.touch_updated_at();

alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.projects enable row level security;
alter table public.designs enable row level security;
alter table public.comments enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "Profiles are visible to owner" on public.profiles;
create policy "Profiles are visible to owner"
on public.profiles for select
using (auth.uid() = id);

drop policy if exists "Profiles can be inserted by owner" on public.profiles;
create policy "Profiles can be inserted by owner"
on public.profiles for insert
with check (auth.uid() = id);

drop policy if exists "Profiles can be updated by owner" on public.profiles;
create policy "Profiles can be updated by owner"
on public.profiles for update
using (auth.uid() = id);

drop policy if exists "Admins manage their clients" on public.clients;
create policy "Admins manage their clients"
on public.clients for all
using (auth.uid() = agency_id)
with check (auth.uid() = agency_id);

drop policy if exists "Admins manage their projects" on public.projects;
create policy "Admins manage their projects"
on public.projects for all
using (auth.uid() = agency_id)
with check (auth.uid() = agency_id);

drop policy if exists "Admins manage their designs" on public.designs;
create policy "Admins manage their designs"
on public.designs for all
using (auth.uid() = agency_id)
with check (auth.uid() = agency_id);

drop policy if exists "Admins manage comments on their projects" on public.comments;
create policy "Admins manage comments on their projects"
on public.comments for all
using (
  exists (
    select 1 from public.projects
    where projects.id = comments.project_id
      and projects.agency_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.projects
    where projects.id = comments.project_id
      and projects.agency_id = auth.uid()
  )
);

drop policy if exists "Admins manage their notifications" on public.notifications;
create policy "Admins manage their notifications"
on public.notifications for all
using (auth.uid() = agency_id)
with check (auth.uid() = agency_id);

insert into storage.buckets (id, name, public)
values ('designs', 'designs', false)
on conflict (id) do nothing;

drop policy if exists "Admins upload project designs" on storage.objects;
create policy "Admins upload project designs"
on storage.objects for insert
with check (
  bucket_id = 'designs'
  and auth.uid()::text = (storage.foldername(name))[1]
);

drop policy if exists "Admins read project designs" on storage.objects;
create policy "Admins read project designs"
on storage.objects for select
using (
  bucket_id = 'designs'
  and auth.uid()::text = (storage.foldername(name))[1]
);

drop policy if exists "Admins update project designs" on storage.objects;
create policy "Admins update project designs"
on storage.objects for update
using (
  bucket_id = 'designs'
  and auth.uid()::text = (storage.foldername(name))[1]
);

drop policy if exists "Admins delete project designs" on storage.objects;
create policy "Admins delete project designs"
on storage.objects for delete
using (
  bucket_id = 'designs'
  and auth.uid()::text = (storage.foldername(name))[1]
);

drop function if exists public.get_portal_projects(text);
create or replace function public.get_portal_projects(input_token text)
returns table (
  id uuid,
  agency_id uuid,
  client_id uuid,
  share_token text,
  name text,
  brief text,
  notes text,
  status public.project_status,
  due_date date,
  portal_message text,
  created_at timestamptz,
  updated_at timestamptz,
  client_name text,
  client_contact_name text,
  client_email text,
  client_portal_token text
)
language sql
security definer
set search_path = public
as $$
  select
    projects.id,
    projects.agency_id,
    projects.client_id,
    projects.share_token,
    projects.name,
    projects.brief,
    projects.notes,
    projects.status,
    projects.due_date,
    profiles.default_portal_message as portal_message,
    projects.created_at,
    projects.updated_at,
    clients.name as client_name,
    clients.contact_name as client_contact_name,
    clients.email as client_email,
    clients.portal_token as client_portal_token
  from public.projects
  join public.clients on clients.id = projects.client_id
  left join public.profiles on profiles.id = projects.agency_id
  where projects.share_token = input_token
  order by projects.updated_at desc;
$$;

create or replace function public.get_portal_designs(input_token text, input_project_id uuid)
returns setof public.designs
language sql
security definer
set search_path = public
as $$
  select designs.*
  from public.designs
  join public.projects on projects.id = designs.project_id
  where projects.share_token = input_token
    and designs.project_id = input_project_id
  order by designs.created_at desc;
$$;

create or replace function public.get_portal_comments(input_token text, input_project_id uuid)
returns setof public.comments
language sql
security definer
set search_path = public
as $$
  select comments.*
  from public.comments
  join public.projects on projects.id = comments.project_id
  where projects.share_token = input_token
    and comments.project_id = input_project_id
    and comments.is_client_visible = true
  order by comments.created_at asc;
$$;

create or replace function public.portal_add_design_comment(
  input_token text,
  input_project_id uuid,
  input_design_id uuid,
  input_author_name text,
  input_body text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  target_agency_id uuid;
  should_notify boolean;
begin
  select projects.agency_id, coalesce(profiles.notify_client_comments, true)
  into target_agency_id, should_notify
  from public.projects
  left join public.profiles on profiles.id = projects.agency_id
  where projects.share_token = input_token
    and projects.id = input_project_id;

  if target_agency_id is not null and nullif(trim(input_body), '') is not null then
    insert into public.comments (project_id, design_id, author_name, body, is_client_visible)
    values (input_project_id, input_design_id, coalesce(nullif(input_author_name, ''), 'Client'), input_body, true);

    if should_notify then
      insert into public.notifications (agency_id, project_id, design_id, type, title, body)
      values (
        target_agency_id,
        input_project_id,
        input_design_id,
        'client_comment',
        'New client comment',
        left(input_body, 240)
      );
    end if;
  end if;
end;
$$;

create or replace function public.portal_project_decision(
  input_token text,
  input_project_id uuid,
  input_design_id uuid,
  input_decision text,
  input_feedback text default ''
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  next_status public.project_status;
  next_decision public.design_decision;
  target_agency_id uuid;
  should_notify_approval boolean;
  should_notify_revision boolean;
begin
  next_status := case
    when input_decision = 'approve' then 'Approved'::public.project_status
    else 'Revision Requested'::public.project_status
  end;

  next_decision := case
    when input_decision = 'approve' then 'approved'::public.design_decision
    else 'revision_requested'::public.design_decision
  end;

  select
    projects.agency_id,
    coalesce(profiles.notify_approval_updates, true),
    coalesce(profiles.notify_revision_requests, true)
  into target_agency_id, should_notify_approval, should_notify_revision
  from public.projects
  left join public.profiles on profiles.id = projects.agency_id
  where projects.share_token = input_token
    and projects.id = input_project_id;

  if target_agency_id is not null then
    update public.projects
    set status = next_status
    where id = input_project_id;

    if input_design_id is not null then
      update public.designs
      set decision = next_decision
      where id = input_design_id
        and project_id = input_project_id;
    end if;

    insert into public.comments (project_id, design_id, author_name, body, is_client_visible)
    values (
      input_project_id,
      input_design_id,
      'Client',
      case
        when nullif(input_feedback, '') is not null then input_feedback
        when input_decision = 'approve' then 'Approved this design.'
        else 'Requested revisions on this design.'
      end,
      true
    );

    if (input_decision = 'approve' and should_notify_approval) or (input_decision <> 'approve' and should_notify_revision) then
      insert into public.notifications (agency_id, project_id, design_id, type, title, body)
      values (
        target_agency_id,
        input_project_id,
        input_design_id,
        case when input_decision = 'approve' then 'client_approved' else 'client_revision' end,
        case when input_decision = 'approve' then 'Design approved' else 'Revision requested' end,
        case
          when nullif(input_feedback, '') is not null then input_feedback
          when input_decision = 'approve' then 'The client approved a design.'
          else 'The client requested revisions.'
        end
      );
    end if;
  end if;
end;
$$;

grant execute on function public.get_portal_projects(text) to anon, authenticated;
grant execute on function public.get_portal_designs(text, uuid) to anon, authenticated;
grant execute on function public.get_portal_comments(text, uuid) to anon, authenticated;
grant execute on function public.portal_add_design_comment(text, uuid, uuid, text, text) to anon, authenticated;
grant execute on function public.portal_project_decision(text, uuid, uuid, text, text) to anon, authenticated;

create index if not exists clients_agency_id_idx on public.clients(agency_id);
create index if not exists projects_agency_id_idx on public.projects(agency_id);
create index if not exists projects_client_id_idx on public.projects(client_id);
create index if not exists projects_share_token_idx on public.projects(share_token);
create index if not exists designs_project_id_idx on public.designs(project_id);
create index if not exists comments_project_id_idx on public.comments(project_id);
create index if not exists comments_design_id_idx on public.comments(design_id);
create index if not exists notifications_agency_id_idx on public.notifications(agency_id, is_read, created_at desc);
