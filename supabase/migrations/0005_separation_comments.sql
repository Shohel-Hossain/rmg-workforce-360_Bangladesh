-- Factory comment on a separation + the worker's right of reply, and consent-gated history for a hiring factory.
-- No blacklist, no score: a comment is factual text that the worker can read, answer and dispute.
alter table separation_records
  add column factory_comment text check (factory_comment is null or char_length(factory_comment) <= 500),
  add column worker_reply text check (worker_reply is null or char_length(worker_reply) <= 500);

grant select (factory_comment, worker_reply) on separation_records to authenticated;

-- The worker can write ONLY worker_reply on their own separation, via this function.
create or replace function worker_reply_to_separation(sep uuid, reply text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if char_length(coalesce(trim(reply),'')) < 3 or char_length(reply) > 500 then raise exception 'reply must be 3 to 500 characters'; end if;
  update separation_records set worker_reply = trim(reply), updated_at = now() where id = sep and worker_id = my_worker_id() and deleted_at is null;
  if not found then raise exception 'not found'; end if;
  perform log_audit('separation.worker_reply','separation_records',sep::text,'{}');
end $$;
revoke execute on function worker_reply_to_separation(uuid, text) from public, anon;
grant execute on function worker_reply_to_separation(uuid, text) to authenticated;

-- A hiring factory may read another factory's separation ONLY after the worker approved its verification request.
-- Internal notes (reason_note, review_notes) and settlement are never returned. A disputed record's comment is withheld.
create or replace function consented_separations(p_worker uuid)
returns table (separation_date date, category separation_category, verification verification_status, factory_comment text, worker_reply text, comment_withheld boolean)
language sql stable security definer set search_path = public as $$
  select s.separation_date, s.category, s.verification,
         case when s.dispute_status = 'none' then s.factory_comment end,
         s.worker_reply,
         (s.dispute_status <> 'none' and s.factory_comment is not null)
  from separation_records s
  where s.worker_id = p_worker and s.deleted_at is null
    and exists (select 1 from verification_requests v
                where v.worker_id = p_worker and v.status = 'approved' and v.worker_consent_at is not null
                  and v.requesting_factory_id = any (my_factory_ids()))
  order by s.separation_date desc
$$;
revoke execute on function consented_separations(uuid) from public, anon;
grant execute on function consented_separations(uuid) to authenticated;
