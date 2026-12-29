-- Error logs: persisted server/client failures (separate from audit_logs).
-- Written only by the app with the service-role key (RLS on, no policies).

create table public.error_logs (
  id uuid primary key default gen_random_uuid(),

  level text not null default 'error'
    check (level in ('error', 'warning')),
  source text not null default 'server'
    check (source in (
      'server',
      'server_action',
      'request',
      'database',
      'storage',
      'auth',
      'client',
      'cron'
    )),
  scope text not null,
  message text not null,
  error_name text,
  error_code text,
  stack text,
  digest text,

  route text,
  method text,
  status_code integer,

  user_id uuid references public.profiles(id) on delete set null,
  metadata jsonb,

  created_at timestamptz not null default now()
);

comment on table public.error_logs is
  'Application failures captured by lib/ops (server actions, request errors, Supabase failures, client error boundaries).';
comment on column public.error_logs.level is
  'error = unexpected failure; warning = handled/expected failure worth reviewing.';
comment on column public.error_logs.source is
  'Layer that captured the failure (server, server_action, request, database, storage, auth, client, cron).';
comment on column public.error_logs.scope is
  'Code location label, e.g. runManagerAction or supabase:rest/students.';

create index idx_error_logs_created_at
  on public.error_logs (created_at desc, id desc);
create index idx_error_logs_level_created_at
  on public.error_logs (level, created_at desc);
create index idx_error_logs_source_created_at
  on public.error_logs (source, created_at desc);
create index idx_error_logs_user_id
  on public.error_logs (user_id);

alter table public.error_logs enable row level security;

revoke all on table public.error_logs from anon, authenticated;

--------------------------------------------------
-- RBAC: error_logs.view / error_logs.delete (manager)
--------------------------------------------------

insert into public.permissions (key, label, feature_group, access)
values
  ('error_logs.view', 'View error logs', 'error_logs', 'read'),
  ('error_logs.delete', 'Delete error logs', 'error_logs', 'write')
on conflict (key) do update
set
  label = excluded.label,
  feature_group = excluded.feature_group,
  access = excluded.access;

insert into public.role_permissions (role, permission_key)
values
  ('manager', 'error_logs.view'),
  ('manager', 'error_logs.delete')
on conflict (role, permission_key) do nothing;

--------------------------------------------------
-- Retention: keep 90 days
--------------------------------------------------

create or replace function public.purge_old_error_logs()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_deleted integer;
begin
  delete from public.error_logs
  where created_at < now() - interval '90 days';

  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;

revoke all on function public.purge_old_error_logs() from public, anon, authenticated;

select cron.schedule(
  'purge-old-error-logs',
  '30 3 * * *',
  $$ select public.purge_old_error_logs(); $$
);
