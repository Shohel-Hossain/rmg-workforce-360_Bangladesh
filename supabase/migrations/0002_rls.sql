-- RMG WORKFORCE 360 — Row Level Security
-- Principle: default deny. Every table has RLS enabled; no policy uses "using (true)".

-- ---------- helper functions ----------
create or replace function auth_role_codes() returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(r.code), '{}')
  from user_roles ur join roles r on r.id = ur.role_id
  where ur.user_id = auth.uid()
$$;
create or replace function has_any_role(codes text[]) returns boolean
language sql stable security definer set search_path = public as $$
  select auth_role_codes() && codes
$$;
create or replace function my_factory_ids() returns uuid[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(distinct ur.factory_id), '{}')
  from user_roles ur join roles r on r.id = ur.role_id
  where ur.user_id = auth.uid() and ur.factory_id is not null
    and r.code in ('factory_owner','factory_hr_manager','factory_hr_executive')
$$;
create or replace function my_worker_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from workers where user_id = auth.uid() and deleted_at is null
$$;
create or replace function is_platform_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select has_any_role(array['super_admin','government_admin'])
$$;
create or replace function factory_can_see_worker(w uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from employment_records e
    where e.worker_id = w and e.deleted_at is null and e.factory_id = any (my_factory_ids())
  ) or exists (
    select 1 from verification_requests v
    where v.worker_id = w and v.status = 'approved' and v.worker_consent_at is not null
      and v.requesting_factory_id = any (my_factory_ids())
  )
$$;

-- ---------- enable RLS everywhere ----------
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname='public' loop
    execute format('alter table %I enable row level security', t);
    execute format('alter table %I force row level security', t);
  end loop;
end $$;

-- ---------- reference / identity tables ----------
create policy roles_read on roles for select to authenticated using (auth.uid() is not null);
create policy roles_admin on roles for all to authenticated using (has_any_role(array['super_admin'])) with check (has_any_role(array['super_admin']));
create policy perms_read on permissions for select to authenticated using (has_any_role(array['super_admin','auditor']));
create policy perms_admin on permissions for all to authenticated using (has_any_role(array['super_admin'])) with check (has_any_role(array['super_admin']));
create policy roleperms_read on role_permissions for select to authenticated using (has_any_role(array['super_admin','auditor']));
create policy roleperms_admin on role_permissions for all to authenticated using (has_any_role(array['super_admin'])) with check (has_any_role(array['super_admin']));

create policy org_read on organizations for select to authenticated
  using (deleted_at is null and (is_platform_admin() or id = (select organization_id from users where id = auth.uid())));
create policy org_admin on organizations for all to authenticated
  using (has_any_role(array['super_admin'])) with check (has_any_role(array['super_admin']));

create policy users_self on users for select to authenticated using (id = auth.uid());
create policy users_admin_read on users for select to authenticated using (has_any_role(array['super_admin']));
create policy users_self_update on users for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy users_admin_write on users for all to authenticated
  using (has_any_role(array['super_admin'])) with check (has_any_role(array['super_admin']));

create policy user_roles_self on user_roles for select to authenticated using (user_id = auth.uid());
create policy user_roles_admin on user_roles for all to authenticated
  using (has_any_role(array['super_admin'])) with check (has_any_role(array['super_admin']));

-- ---------- factories ----------
-- Industry bodies / DIFE see the factory directory (organizational data, not personal data).
create policy factories_read on factories for select to authenticated using (
  deleted_at is null and (
    id = any (my_factory_ids())
    or has_any_role(array['super_admin','government_admin','bgmea_admin','bkmea_admin','dife_officer','auditor'])
  ));
create policy factories_admin_write on factories for all to authenticated
  using (is_platform_admin()) with check (is_platform_admin());
create policy factories_own_update on factories for update to authenticated
  using (id = any (my_factory_ids()) and has_any_role(array['factory_owner','factory_hr_manager']))
  with check (id = any (my_factory_ids()));

-- ---------- workers ----------
create policy workers_self on workers for select to authenticated using (user_id = auth.uid() and deleted_at is null);
create policy workers_admin_read on workers for select to authenticated using (is_platform_admin() and deleted_at is null);
create policy workers_factory_read on workers for select to authenticated
  using (deleted_at is null and has_any_role(array['factory_owner','factory_hr_manager','factory_hr_executive']) and factory_can_see_worker(id));
create policy workers_register on workers for insert to authenticated
  with check (is_platform_admin() or has_any_role(array['factory_hr_manager','factory_hr_executive']));
create policy workers_update_staff on workers for update to authenticated
  using (is_platform_admin() or (has_any_role(array['factory_hr_manager']) and factory_can_see_worker(id)))
  with check (is_platform_admin() or (has_any_role(array['factory_hr_manager']) and factory_can_see_worker(id)));
-- Workers cannot edit their own row directly; they use profile_change_requests.

-- Only platform admins may change verification state.
create or replace function guard_worker_verification() returns trigger language plpgsql as $$
begin
  if new.verification is distinct from old.verification and not is_platform_admin() then
    raise exception 'only platform administrators may change verification status';
  end if;
  return new;
end $$;
create trigger trg_workers_guard before update on workers for each row execute function guard_worker_verification();

-- child tables of worker: same visibility as the worker, via the parent
create policy waddr_read on worker_addresses for select to authenticated using (
  deleted_at is null and (worker_id = my_worker_id() or is_platform_admin()));   -- address restricted: no factory access
create policy waddr_write on worker_addresses for all to authenticated
  using (is_platform_admin()) with check (is_platform_admin());

create policy wskills_read on worker_skills for select to authenticated using (
  deleted_at is null and (worker_id = my_worker_id() or is_platform_admin() or factory_can_see_worker(worker_id)));
create policy wskills_write on worker_skills for all to authenticated
  using (is_platform_admin() or factory_can_see_worker(worker_id)) with check (is_platform_admin() or factory_can_see_worker(worker_id));

create policy wdocs_read on worker_documents for select to authenticated using (
  deleted_at is null and (worker_id = my_worker_id() or is_platform_admin()));
create policy wdocs_insert on worker_documents for insert to authenticated
  with check (worker_id = my_worker_id() or is_platform_admin());

create policy training_read on training_records for select to authenticated using (
  deleted_at is null and (worker_id = my_worker_id() or is_platform_admin() or factory_can_see_worker(worker_id)));
create policy training_write on training_records for all to authenticated
  using (is_platform_admin() or factory_can_see_worker(worker_id)) with check (is_platform_admin() or factory_can_see_worker(worker_id));

-- ---------- employment ----------
create policy emp_self on employment_records for select to authenticated using (worker_id = my_worker_id() and deleted_at is null);
create policy emp_admin on employment_records for select to authenticated using (is_platform_admin() and deleted_at is null);
create policy emp_factory_read on employment_records for select to authenticated using (
  deleted_at is null and (
    factory_id = any (my_factory_ids())
    or exists (select 1 from verification_requests v where v.worker_id = employment_records.worker_id
               and v.status='approved' and v.worker_consent_at is not null and v.requesting_factory_id = any (my_factory_ids()))));
create policy emp_factory_write on employment_records for insert to authenticated
  with check (factory_id = any (my_factory_ids()) and has_any_role(array['factory_hr_manager','factory_hr_executive']));
create policy emp_factory_update on employment_records for update to authenticated
  using (factory_id = any (my_factory_ids()) and has_any_role(array['factory_hr_manager']))
  with check (factory_id = any (my_factory_ids()));

create policy ev_self on employment_events for select to authenticated using (worker_id = my_worker_id() and deleted_at is null);
create policy ev_admin on employment_events for select to authenticated using (is_platform_admin() and deleted_at is null);
create policy ev_factory_read on employment_events for select to authenticated using (deleted_at is null and factory_id = any (my_factory_ids()));
create policy ev_factory_insert on employment_events for insert to authenticated
  with check (factory_id = any (my_factory_ids()) and has_any_role(array['factory_hr_manager','factory_hr_executive']));
create policy ev_factory_update on employment_events for update to authenticated
  using (factory_id = any (my_factory_ids()) and has_any_role(array['factory_hr_manager']) and verification <> 'verified')
  with check (factory_id = any (my_factory_ids()));

-- separations: only the recording factory, the worker, and platform admins. Other factories never see them.
create policy sep_self on separation_records for select to authenticated using (worker_id = my_worker_id() and deleted_at is null);
create policy sep_admin on separation_records for select to authenticated using (is_platform_admin() and deleted_at is null);
create policy sep_factory_read on separation_records for select to authenticated using (deleted_at is null and factory_id = any (my_factory_ids()));
create policy sep_factory_insert on separation_records for insert to authenticated
  with check (factory_id = any (my_factory_ids()) and has_any_role(array['factory_hr_manager','factory_hr_executive']));
create policy sep_factory_update on separation_records for update to authenticated
  using (factory_id = any (my_factory_ids()) and has_any_role(array['factory_hr_manager']) and dispute_status = 'none')
  with check (factory_id = any (my_factory_ids()));
-- worker may acknowledge/dispute only those two columns, via RPC
create or replace function worker_respond_to_separation(sep uuid, acknowledge boolean, dispute boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from separation_records where id = sep and worker_id = my_worker_id()) then
    raise exception 'not found';
  end if;
  update separation_records set
    worker_acknowledged_at = case when acknowledge then now() else worker_acknowledged_at end,
    dispute_status = case when dispute then 'open' else dispute_status end,
    verification = case when dispute then 'disputed' else verification end
  where id = sep;
  perform log_audit('separation.worker_response','separation_records',sep::text, jsonb_build_object('ack',acknowledge,'dispute',dispute));
end $$;

-- Restrict the settlement column: not readable via the table API.
revoke select on separation_records from authenticated;
grant select (id,event_id,worker_id,factory_id,category,separation_date,reason_note,notice_info,supporting_doc_path,
              verification,worker_acknowledged_at,dispute_status,review_notes,correction_history,created_at,updated_at,deleted_at)
  on separation_records to authenticated;
create or replace function get_settlement_status(sep uuid) returns text
language sql stable security definer set search_path = public as $$
  select s.settlement_status from separation_records s
  where s.id = sep and (s.worker_id = my_worker_id() or s.factory_id = any (my_factory_ids()) or is_platform_admin())
$$;

create policy vr_self on verification_requests for select to authenticated using (worker_id = my_worker_id());
create policy vr_self_consent on verification_requests for update to authenticated
  using (worker_id = my_worker_id()) with check (worker_id = my_worker_id());
create policy vr_factory on verification_requests for select to authenticated using (requesting_factory_id = any (my_factory_ids()));
create policy vr_factory_insert on verification_requests for insert to authenticated
  with check (requesting_factory_id = any (my_factory_ids()) and has_any_role(array['factory_hr_manager','factory_hr_executive']));
create policy vr_admin on verification_requests for all to authenticated using (is_platform_admin()) with check (is_platform_admin());

-- ---------- grievances ----------
create policy gr_self_read on grievances for select to authenticated using (worker_id = my_worker_id() and deleted_at is null);
create policy gr_self_insert on grievances for insert to authenticated with check (worker_id = my_worker_id());
create policy gr_reviewer on grievances for all to authenticated
  using (is_platform_admin() or (assigned_reviewer = auth.uid() and has_any_role(array['dife_officer'])))
  with check (is_platform_admin() or (assigned_reviewer = auth.uid() and has_any_role(array['dife_officer'])));
-- Complainant protection: factories never read grievances (they only see the corrected record outcome).
create policy gru_read on grievance_updates for select to authenticated using (
  exists (select 1 from grievances g where g.id = grievance_id and (g.worker_id = my_worker_id() or is_platform_admin() or g.assigned_reviewer = auth.uid())));
create policy gru_insert on grievance_updates for insert to authenticated with check (
  actor_id = auth.uid() and exists (select 1 from grievances g where g.id = grievance_id and (g.worker_id = my_worker_id() or is_platform_admin() or g.assigned_reviewer = auth.uid())));

create policy pcr_self on profile_change_requests for select to authenticated using (worker_id = my_worker_id());
create policy pcr_self_insert on profile_change_requests for insert to authenticated with check (worker_id = my_worker_id() and status = 'pending');
create policy pcr_admin on profile_change_requests for all to authenticated using (is_platform_admin()) with check (is_platform_admin());

-- ---------- notifications / audit / settings ----------
create policy notif_self on notifications for select to authenticated using (user_id = auth.uid());
create policy notif_self_update on notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy audit_read on audit_logs for select to authenticated using (has_any_role(array['super_admin','auditor']));
revoke insert, update, delete on audit_logs from authenticated, anon;
create or replace function log_audit(p_action text, p_entity text, p_entity_id text, p_meta jsonb default '{}')
returns void language sql security definer set search_path = public as $$
  insert into audit_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
  values (auth.uid(), array_to_string(auth_role_codes(), ','), p_action, p_entity, p_entity_id, p_meta)
$$;
create policy settings_read on system_settings for select to authenticated using (has_any_role(array['super_admin']));
create policy settings_write on system_settings for all to authenticated using (has_any_role(array['super_admin'])) with check (has_any_role(array['super_admin']));

-- anon gets nothing at table level
revoke all on all tables in schema public from anon;

-- ---------- aggregated statistics (researchers, BGMEA/BKMEA, DIFE) ----------
-- k-anonymity: groups smaller than 5 are suppressed to prevent re-identification.
create or replace function stats_workers_by_district()
returns table (district text, worker_count bigint)
language sql stable security definer set search_path = public as $$
  select w.district, count(*) from workers w
  where w.deleted_at is null
    and has_any_role(array['super_admin','government_admin','bgmea_admin','bkmea_admin','dife_officer','researcher','auditor'])
  group by w.district having count(*) >= 5
$$;
create or replace function stats_events_by_month()
returns table (month date, event_type event_type, event_count bigint)
language sql stable security definer set search_path = public as $$
  select date_trunc('month', e.effective_date)::date, e.event_type, count(*) from employment_events e
  where e.deleted_at is null
    and has_any_role(array['super_admin','government_admin','bgmea_admin','bkmea_admin','dife_officer','researcher','auditor'])
  group by 1,2 having count(*) >= 5
$$;
revoke execute on function stats_workers_by_district(), stats_events_by_month() from public, anon;
grant execute on function stats_workers_by_district(), stats_events_by_month() to authenticated;

-- ---------- storage: private bucket for documents ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('worker-documents','worker-documents', false, 5242880, array['application/pdf','image/jpeg','image/png'])
on conflict (id) do nothing;
create policy wdocs_storage_read on storage.objects for select to authenticated
  using (bucket_id='worker-documents' and ((storage.foldername(name))[1] = my_worker_id()::text or is_platform_admin()));
create policy wdocs_storage_write on storage.objects for insert to authenticated
  with check (bucket_id='worker-documents' and ((storage.foldername(name))[1] = my_worker_id()::text or is_platform_admin()));
