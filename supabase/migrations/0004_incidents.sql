-- Safety incidents, hazards and compliance reports + factory safety profiles.
-- Design: factual, status-tracked, with right of reply. No composite "safety score" or public ranking exists.
create type incident_kind as enum ('fire','structural','machinery','chemical','electrical','blocked_exit','overcrowding','compliance_violation');
create type incident_severity as enum ('near_miss','minor','serious','critical');
create type incident_status as enum ('reported','under_review','verified','closed','disputed');
create type incident_source as enum ('factory_self_report','inspection','worker_report');

create table factory_safety_profiles (
  factory_id uuid primary key references factories(id) on delete cascade,
  floors integer check (floors between 1 and 40),
  exits integer check (exits >= 0),
  fire_alarm boolean, sprinklers boolean,
  last_fire_drill date, last_inspection date,
  structural_certificate text check (structural_certificate in ('valid','expired','unknown')) default 'unknown',
  verified boolean not null default false,          -- true only when backed by an inspection source
  verification_source text,
  latitude numeric(8,5) check (latitude between 20 and 27), longitude numeric(8,5) check (longitude between 87 and 93),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table incidents (
  id uuid primary key default gen_random_uuid(),
  incident_code text unique not null default ('INC-' || substr(gen_random_uuid()::text,1,8)),
  factory_id uuid not null references factories(id),
  occurred_on date not null check (occurred_on <= current_date),
  kind incident_kind not null,
  severity incident_severity not null,
  status incident_status not null default 'reported',
  source incident_source not null default 'factory_self_report',
  floor integer check (floor between 0 and 40),
  injuries integer not null default 0 check (injuries >= 0),
  fatalities integer not null default 0 check (fatalities >= 0),
  summary text not null check (char_length(summary) between 10 and 1000),
  preliminary_cause text,
  remediation jsonb not null default '[]',
  factory_reply text,                                -- right of reply
  reported_by uuid references users(id),             -- never exposed to other roles
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), deleted_at timestamptz
);
create index incidents_factory_idx on incidents (factory_id, occurred_on desc);
create index incidents_kind_idx on incidents (kind, severity) where deleted_at is null;
create trigger trg_incidents_updated before update on incidents for each row execute function set_updated_at();
create trigger trg_fsp_updated before update on factory_safety_profiles for each row execute function set_updated_at();

alter table factory_safety_profiles enable row level security; alter table factory_safety_profiles force row level security;
alter table incidents enable row level security; alter table incidents force row level security;

create or replace function can_read_all_incidents() returns boolean language sql stable security definer set search_path = public as $$
  select has_any_role(array['super_admin','government_admin','bgmea_admin','bkmea_admin','dife_officer','auditor']) $$;

create policy fsp_read on factory_safety_profiles for select to authenticated
  using (can_read_all_incidents() or factory_id = any (my_factory_ids()));
create policy fsp_write on factory_safety_profiles for all to authenticated
  using (has_any_role(array['super_admin','dife_officer'])) with check (has_any_role(array['super_admin','dife_officer']));

create policy inc_read_all on incidents for select to authenticated using (deleted_at is null and can_read_all_incidents());
create policy inc_read_own on incidents for select to authenticated using (deleted_at is null and factory_id = any (my_factory_ids()));
-- factories may only report for themselves, as self-reports in 'reported' status
create policy inc_insert_factory on incidents for insert to authenticated
  with check (factory_id = any (my_factory_ids()) and has_any_role(array['factory_hr_manager','factory_hr_executive'])
              and source = 'factory_self_report' and status = 'reported');
create policy inc_insert_inspector on incidents for insert to authenticated
  with check (has_any_role(array['super_admin','dife_officer']));
-- only reviewers change status / findings
create policy inc_review on incidents for update to authenticated
  using (has_any_role(array['super_admin','government_admin','dife_officer'])) with check (has_any_role(array['super_admin','government_admin','dife_officer']));

-- Right of reply: a factory can write ONLY the reply column on its own incidents.
create or replace function reply_to_incident(p_incident uuid, p_reply text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if char_length(coalesce(p_reply,'')) < 5 then raise exception 'reply too short'; end if;
  if not has_any_role(array['factory_owner','factory_hr_manager']) then raise exception 'not allowed'; end if;
  update incidents set factory_reply = p_reply where id = p_incident and factory_id = any (my_factory_ids());
  if not found then raise exception 'not found'; end if;
  perform log_audit('incident.reply','incidents',p_incident::text,'{}');
end $$;
grant execute on function reply_to_incident(uuid, text) to authenticated;
revoke execute on function reply_to_incident(uuid, text) from anon, public;

-- Aggregates for researchers: no factory identity, groups under 5 suppressed.
create or replace function stats_incidents_by_district()
returns table (district text, kind incident_kind, incident_count bigint)
language sql stable security definer set search_path = public as $$
  select f.district, i.kind, count(*) from incidents i join factories f on f.id = i.factory_id
  where i.deleted_at is null and has_any_role(array['super_admin','government_admin','bgmea_admin','bkmea_admin','dife_officer','researcher','auditor'])
  group by f.district, i.kind having count(*) >= 5 $$;
revoke execute on function stats_incidents_by_district() from public, anon;
grant execute on function stats_incidents_by_district() to authenticated;
-- Aggregate factory map for researchers (district level, k>=5)
create or replace function stats_factories_by_district()
returns table (district text, factory_count bigint)
language sql stable security definer set search_path = public as $$
  select f.district, count(*) from factories f where f.deleted_at is null
    and has_any_role(array['super_admin','government_admin','bgmea_admin','bkmea_admin','dife_officer','researcher','auditor'])
  group by f.district having count(*) >= 5 $$;
revoke execute on function stats_factories_by_district() from public, anon;
grant execute on function stats_factories_by_district() to authenticated;
