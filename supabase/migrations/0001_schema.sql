-- RMG WORKFORCE 360 — core schema
create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- enums ----------
create type verification_status as enum ('unverified','pending','verified','disputed','rejected');
create type employment_status as enum ('employed','available','inactive');
create type event_type as enum ('new_joining','probation','permanent','department_transfer','designation_change','salary_update','resignation','termination','retrenchment','factory_closure','contract_expiration','re_employment');
create type separation_category as enum ('voluntary_resignation','retrenchment','termination','contract_expiration','factory_closure','mutual_separation','other_under_review');
create type grievance_category as enum ('incorrect_employment_info','salary_settlement_issue','unauthorized_profile_change','identity_mismatch','employment_verification_issue','other');
create type grievance_status as enum ('submitted','under_review','info_required','resolved','rejected','appealed');
create type org_type as enum ('platform','government','bgmea','bkmea','dife','industry_body','factory_group');

-- ---------- identity / RBAC ----------
create table roles (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  description text,
  created_at timestamptz not null default now()
);
create table permissions (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  description text,
  created_at timestamptz not null default now()
);
create table role_permissions (
  role_id uuid not null references roles(id) on delete cascade,
  permission_id uuid not null references permissions(id) on delete cascade,
  primary key (role_id, permission_id)
);
create table organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_bn text,
  type org_type not null,
  is_verified boolean not null default false,
  authorization_reference text, -- documented written authorization, if any
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  organization_id uuid references organizations(id),
  locale text not null default 'en' check (locale in ('en','bn')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table factories (
  id uuid primary key default gen_random_uuid(),
  factory_code text unique not null,
  name text not null,
  name_bn text,
  membership_ref text,
  membership_verified boolean not null default false,
  address text,
  district text not null,
  division text,
  factory_type text,
  product_categories text[] not null default '{}',
  worker_count_declared integer check (worker_count_declared >= 0),
  hr_contact_name text,
  hr_contact_phone text,
  is_active boolean not null default true,
  verification verification_status not null default 'pending',
  organization_id uuid references organizations(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  role_id uuid not null references roles(id),
  factory_id uuid references factories(id),         -- scope for factory roles
  organization_id uuid references organizations(id),-- scope for stakeholder roles
  created_at timestamptz not null default now(),
  unique (user_id, role_id, factory_id)
);

-- ---------- workers ----------
create sequence worker_seq start 100001;
create table workers (
  id uuid primary key default gen_random_uuid(),
  worker_code text unique not null default ('WR-' || nextval('worker_seq')),
  user_id uuid unique references users(id),
  full_name text not null,
  name_bn text,
  photo_path text,
  date_of_birth date not null check (date_of_birth < current_date),
  gender text check (gender in ('female','male','other')),
  contact_number text,
  emergency_contact text,
  district text,
  upazila text,
  education text,
  job_category text,
  department text,
  designation text,
  experience_months integer not null default 0 check (experience_months >= 0),
  status employment_status not null default 'available',
  verification verification_status not null default 'pending',
  consent_given_at timestamptz not null,
  registered_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index workers_name_trgm on workers using gin (full_name gin_trgm_ops);
create index workers_district_idx on workers (district);
create index workers_status_idx on workers (status) where deleted_at is null;
create index workers_dob_idx on workers (date_of_birth);
create index workers_contact_idx on workers (contact_number);

create table worker_addresses (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references workers(id) on delete cascade,
  address_line text not null,
  district text, upazila text,
  is_current boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table worker_skills (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references workers(id) on delete cascade,
  skill text not null,
  level text check (level in ('basic','intermediate','advanced')),
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (worker_id, skill)
);
create table worker_documents (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references workers(id) on delete cascade,
  doc_type text not null,
  storage_path text not null,   -- private bucket path, never a public URL
  mime_type text not null check (mime_type in ('application/pdf','image/jpeg','image/png')),
  size_bytes integer not null check (size_bytes > 0 and size_bytes <= 5242880),
  uploaded_by uuid references users(id),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table training_records (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references workers(id) on delete cascade,
  title text not null,
  provider text,
  completed_on date,
  verification verification_status not null default 'unverified',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- ---------- employment ----------
create table employment_records (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references workers(id),
  factory_id uuid not null references factories(id),
  department text,
  designation text,
  start_date date not null,
  end_date date,
  is_current boolean not null default true,
  verification verification_status not null default 'pending',
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (end_date is null or end_date >= start_date)
);
create unique index one_current_job_per_worker on employment_records (worker_id) where is_current and deleted_at is null;
create index employment_factory_idx on employment_records (factory_id);
create index employment_worker_idx on employment_records (worker_id);

create table employment_events (
  id uuid primary key default gen_random_uuid(),
  event_code text unique not null default ('EV-' || substr(gen_random_uuid()::text,1,8)),
  employment_id uuid references employment_records(id),
  worker_id uuid not null references workers(id),
  factory_id uuid not null references factories(id),
  event_type event_type not null,
  effective_date date not null,
  submitted_by uuid references users(id),
  supporting_doc_path text,
  verification verification_status not null default 'pending',
  review_history jsonb not null default '[]',
  worker_notified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index events_worker_idx on employment_events (worker_id, effective_date);
create index events_factory_idx on employment_events (factory_id, effective_date);

create table separation_records (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null unique references employment_events(id),
  worker_id uuid not null references workers(id),
  factory_id uuid not null references factories(id),
  category separation_category not null,
  separation_date date not null,
  reason_note text,
  notice_info text,
  settlement_status text,      -- restricted column (see column privileges below)
  supporting_doc_path text,
  verification verification_status not null default 'pending',
  worker_acknowledged_at timestamptz,
  dispute_status text not null default 'none' check (dispute_status in ('none','open','resolved','upheld')),
  review_notes text,
  correction_history jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
-- NOTE: there is intentionally no "misconduct" flag, blacklist or employability score anywhere in this schema.

create table verification_requests (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references workers(id),
  requesting_factory_id uuid references factories(id),
  requesting_user_id uuid references users(id),
  worker_consent_at timestamptz,         -- history is released only after worker consent
  status text not null default 'pending' check (status in ('pending','approved','denied','expired')),
  decided_by uuid references users(id),
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- grievances / corrections ----------
create sequence grievance_seq start 1001;
create table grievances (
  id uuid primary key default gen_random_uuid(),
  ticket_code text unique not null default ('GR-' || nextval('grievance_seq')),
  worker_id uuid not null references workers(id),
  category grievance_category not null,
  description text not null check (char_length(description) between 10 and 4000),
  related_event_id uuid references employment_events(id),
  status grievance_status not null default 'submitted',
  assigned_reviewer uuid references users(id),
  resolution_notes text,
  document_paths text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table grievance_updates (
  id uuid primary key default gen_random_uuid(),
  grievance_id uuid not null references grievances(id) on delete cascade,
  actor_id uuid references users(id),
  from_status grievance_status,
  to_status grievance_status,
  note text,
  created_at timestamptz not null default now()
);
create table profile_change_requests (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references workers(id),
  field_name text not null,
  old_value text,
  new_value text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_by uuid references users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- notifications / audit / settings ----------
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  kind text not null,
  title text not null,
  body text,
  channel text not null default 'in_app' check (channel in ('in_app','email','sms')),
  delivery_status text not null default 'delivered' check (delivery_status in ('delivered','queued','not_configured','failed')),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create table audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  actor_role text,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}',
  ip inet,
  created_at timestamptz not null default now()
);
create index audit_entity_idx on audit_logs (entity_type, entity_id);
create index audit_actor_idx on audit_logs (actor_id, created_at desc);
create table system_settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references users(id),
  updated_at timestamptz not null default now()
);

-- updated_at triggers
do $$
declare t text;
begin
  for t in select table_name from information_schema.columns
           where table_schema='public' and column_name='updated_at' and table_name not in ('system_settings')
  loop
    execute format('create trigger trg_%s_updated before update on %I for each row execute function set_updated_at()', t, t);
  end loop;
end $$;

-- audit logs are append-only
create or replace function audit_immutable() returns trigger language plpgsql as $$
begin raise exception 'audit_logs is append-only'; end $$;
create trigger audit_no_update before update or delete on audit_logs
  for each row execute function audit_immutable();
