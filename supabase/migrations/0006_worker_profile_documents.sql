-- Phase 4: richer worker profile and document handling.
-- Full NID numbers are NOT stored in clear: last 4 digits for display, a salted hash for duplicate detection.
-- Document images live in the private 'worker-documents' bucket (see 0002); only the path is stored here, read through short-lived signed URLs.
alter table workers
  add column if not exists nid_last4 text check (nid_last4 ~ '^\d{4}$'),
  add column if not exists nid_hash text,
  add column if not exists father_name text,
  add column if not exists mother_name text,
  add column if not exists permanent_address text,
  add column if not exists emergency_name text,
  add column if not exists emergency_relation text,
  add column if not exists wage_method text check (wage_method in ('cash','bank','mobile_banking')),
  add column if not exists registered_by_factory_id uuid references factories(id);
create unique index if not exists workers_nid_hash_uq on workers(nid_hash) where nid_hash is not null and deleted_at is null;

alter table worker_documents
  add constraint worker_documents_type_chk check (doc_type in ('photo','nid_front','nid_back','other'));

-- Access log for every document view (who opened which document, when). Insert-only.
create table if not exists worker_document_access_log (
  id bigint generated always as identity primary key,
  document_id uuid not null references worker_documents(id) on delete cascade,
  accessed_by uuid references users(id),
  accessed_at timestamptz not null default now()
);
alter table worker_document_access_log enable row level security;
alter table worker_document_access_log force row level security;
-- default deny: no policy is granted to anon/authenticated; writes happen through this security-definer function only.
create or replace function log_document_access(p_document uuid) returns void
language sql security definer set search_path = public as $$
  insert into worker_document_access_log(document_id, accessed_by) values (p_document, auth.uid());
$$;
revoke all on function log_document_access(uuid) from public, anon;
grant execute on function log_document_access(uuid) to authenticated;
