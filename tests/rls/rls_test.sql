-- RLS behavioural tests. Run after migrations. Each assertion raises on failure.
\set ON_ERROR_STOP on
reset role;
-- fixtures (as superuser)
insert into auth.users (id, email) values
 ('00000000-0000-0000-0000-0000000000a1','hr.a@demo'),('00000000-0000-0000-0000-0000000000b1','hr.b@demo'),
 ('00000000-0000-0000-0000-0000000000c1','worker1@demo'),('00000000-0000-0000-0000-0000000000c2','worker2@demo'),
 ('00000000-0000-0000-0000-0000000000d1','research@demo'),('00000000-0000-0000-0000-0000000000e1','admin@demo'),
 ('00000000-0000-0000-0000-0000000000f1','bgmea@demo');
insert into users (id,email) select id,email from auth.users;
insert into factories (id,factory_code,name,district) values
 ('10000000-0000-0000-0000-00000000000a','FC-A','Demo A','Dhaka'),('10000000-0000-0000-0000-00000000000b','FC-B','Demo B','Gazipur');
insert into user_roles (user_id, role_id, factory_id) select '00000000-0000-0000-0000-0000000000a1', id, '10000000-0000-0000-0000-00000000000a' from roles where code='factory_hr_manager';
insert into user_roles (user_id, role_id, factory_id) select '00000000-0000-0000-0000-0000000000b1', id, '10000000-0000-0000-0000-00000000000b' from roles where code='factory_hr_manager';
insert into user_roles (user_id, role_id) select '00000000-0000-0000-0000-0000000000c1', id from roles where code='worker';
insert into user_roles (user_id, role_id) select '00000000-0000-0000-0000-0000000000c2', id from roles where code='worker';
insert into user_roles (user_id, role_id) select '00000000-0000-0000-0000-0000000000d1', id from roles where code='researcher';
insert into user_roles (user_id, role_id) select '00000000-0000-0000-0000-0000000000e1', id from roles where code='super_admin';
insert into user_roles (user_id, role_id) select '00000000-0000-0000-0000-0000000000f1', id from roles where code='bgmea_admin';
insert into workers (id,user_id,full_name,date_of_birth,district,consent_given_at) values
 ('20000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-0000000000c1','Worker One','1990-01-01','Dhaka',now()),
 ('20000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-0000000000c2','Worker Two','1992-02-02','Gazipur',now());
insert into employment_records (worker_id,factory_id,start_date) values
 ('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-00000000000a','2024-01-01'),
 ('20000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-00000000000b','2024-01-01');
insert into employment_events (id,worker_id,factory_id,event_type,effective_date) values
 ('30000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-00000000000a','resignation','2025-01-01');
insert into separation_records (id,event_id,worker_id,factory_id,category,separation_date,settlement_status) values
 ('40000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-00000000000a','voluntary_resignation','2025-01-01','paid');
insert into grievances (id,worker_id,category,description) values ('50000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','other','This is a test grievance');

create or replace function as_user(u text) returns void language plpgsql as $$
begin perform set_config('request.jwt.claim.sub', u, false); execute 'set role authenticated'; end $$;
create or replace function expect_count(q text, n int, label text) returns void language plpgsql as $$
declare c int; begin execute 'select count(*) from (' || q || ') s' into c;
  if c <> n then raise exception 'FAIL %: expected % got %', label, n, c; end if; raise notice 'ok   %', label; end $$;
grant execute on function as_user(text), expect_count(text,int,text) to authenticated, public;

-- 1. anonymous role sees nothing
reset role; set role anon;
do $$ begin begin perform 1 from workers; raise exception 'FAIL anon can read workers'; exception when insufficient_privilege then raise notice 'ok   anon denied'; end; end $$;
reset role;

-- 2. factory isolation
select as_user('00000000-0000-0000-0000-0000000000a1');
select expect_count('select 1 from workers', 1, 'HR-A sees only its own worker');
select expect_count($$select 1 from workers where full_name='Worker Two'$$, 0, 'HR-A cannot see factory B worker');
select expect_count('select 1 from employment_records', 1, 'HR-A sees only own employment records');
select expect_count('select 1 from separation_records', 1, 'HR-A sees its separation');
select expect_count('select 1 from grievances', 0, 'HR-A cannot see grievances');
select expect_count('select 1 from worker_addresses', 0, 'HR-A cannot see addresses');
select expect_count('select 1 from audit_logs', 0, 'HR-A cannot read audit logs');
do $$ begin begin perform settlement_status from separation_records; raise exception 'FAIL settlement column readable'; exception when insufficient_privilege then raise notice 'ok   settlement column not directly readable'; end; end $$;
select expect_count($$select 1 from (select get_settlement_status('40000000-0000-0000-0000-000000000001') s) x where s='paid'$$, 1, 'HR-A reads settlement via guarded function');
do $$ begin begin update workers set verification='verified' where id='20000000-0000-0000-0000-000000000001'; raise exception 'FAIL hr verified worker'; exception when others then if sqlerrm like 'FAIL%' then raise; end if; raise notice 'ok   HR cannot change verification status'; end; end $$;
reset role;
select as_user('00000000-0000-0000-0000-0000000000b1');
select expect_count('select 1 from separation_records', 0, 'HR-B cannot see factory A separation');
select expect_count('select 1 from employment_events', 0, 'HR-B cannot see factory A events');
do $$ begin begin insert into employment_events (worker_id,factory_id,event_type,effective_date) values ('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-00000000000a','termination','2025-02-01'); raise exception 'FAIL cross-factory insert'; exception when insufficient_privilege or check_violation then raise notice 'ok   HR-B cannot write events for factory A'; end; end $$;
-- consent flow
reset role;
insert into verification_requests (worker_id, requesting_factory_id, status, worker_consent_at) values ('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-00000000000b','approved', null);
select as_user('00000000-0000-0000-0000-0000000000b1');
select expect_count($$select 1 from workers where full_name='Worker One'$$, 0, 'approved request WITHOUT consent exposes nothing');
select expect_count($$select 1 from consented_separations('20000000-0000-0000-0000-000000000001')$$, 0, 'without consent the consent-gated function returns nothing');
reset role;
update verification_requests set worker_consent_at = now();
select as_user('00000000-0000-0000-0000-0000000000b1');
select expect_count($$select 1 from workers where full_name='Worker One'$$, 1, 'with consent, requesting factory sees worker');
select expect_count($$select 1 from employment_records where worker_id='20000000-0000-0000-0000-000000000001'$$, 1, 'with consent, requesting factory sees employment record');
select expect_count('select 1 from separation_records', 0, 'even with consent, other factory never sees separation');
reset role; update separation_records set factory_comment='Resigned; notice served.', reason_note='internal only' where id='40000000-0000-0000-0000-000000000001';
select as_user('00000000-0000-0000-0000-0000000000b1');
select expect_count($$select 1 from consented_separations('20000000-0000-0000-0000-000000000001') where factory_comment='Resigned; notice served.' and not comment_withheld$$, 1, 'with consent, hiring factory sees category and factory comment via the function');
select expect_count($$select 1 from information_schema.columns where table_name='consented_separations'$$, 0, 'function exposes no table columns');
reset role; update separation_records set dispute_status='open', verification='disputed' where id='40000000-0000-0000-0000-000000000001';
select as_user('00000000-0000-0000-0000-0000000000b1');
select expect_count($$select 1 from consented_separations('20000000-0000-0000-0000-000000000001') where factory_comment is null and comment_withheld and verification='disputed'$$, 1, 'disputed comment is withheld from the hiring factory');
reset role; update separation_records set dispute_status='none', verification='pending' where id='40000000-0000-0000-0000-000000000001';
select as_user('00000000-0000-0000-0000-0000000000c1');
select worker_reply_to_separation('40000000-0000-0000-0000-000000000001', 'I served the full notice period.');
reset role; select expect_count($$select 1 from separation_records where worker_reply='I served the full notice period.' and factory_comment='Resigned; notice served.'$$, 1, 'worker reply stored without touching the factory comment');
select as_user('00000000-0000-0000-0000-0000000000c2');
do $$ begin begin perform worker_reply_to_separation('40000000-0000-0000-0000-000000000001', 'Not my record at all'); raise exception 'FAIL cross reply'; exception when others then if sqlerrm like 'FAIL%' then raise; end if; raise notice 'ok   another worker cannot reply to my separation'; end; end $$;
do $$ begin begin update separation_records set factory_comment='tamper'; if found then raise exception 'FAIL worker edited factory comment'; end if; raise notice 'ok   worker cannot edit factory comment'; exception when insufficient_privilege then raise notice 'ok   worker cannot edit factory comment'; end; end $$;
select as_user('00000000-0000-0000-0000-0000000000b1');

-- 3. workers
reset role; select as_user('00000000-0000-0000-0000-0000000000c1');
select expect_count('select 1 from workers', 1, 'worker sees only self');
select expect_count('select 1 from grievances', 1, 'worker sees own grievance');
select expect_count('select 1 from separation_records', 1, 'worker sees own separation');
do $$ begin begin update workers set full_name='Hacked' where id='20000000-0000-0000-0000-000000000001'; if found then raise exception 'FAIL worker edited own row'; end if; raise notice 'ok   worker cannot edit own row directly'; end; end $$;
select worker_respond_to_separation('40000000-0000-0000-0000-000000000001', true, true);
reset role; select expect_count($$select 1 from separation_records where dispute_status='open' and verification='disputed'$$, 1, 'worker dispute marks record disputed');
select as_user('00000000-0000-0000-0000-0000000000c2');
select expect_count('select 1 from grievances', 0, 'other worker cannot see grievance');
select expect_count('select 1 from separation_records', 0, 'other worker cannot see separation');
do $$ begin begin perform worker_respond_to_separation('40000000-0000-0000-0000-000000000001', true, false); raise exception 'FAIL other worker responded'; exception when others then if sqlerrm like 'FAIL%' then raise; end if; raise notice 'ok   other worker cannot respond to separation'; end; end $$;

-- 4. researcher / stakeholders: no row access, aggregates only
reset role; select as_user('00000000-0000-0000-0000-0000000000d1');
select expect_count('select 1 from workers', 0, 'researcher sees no worker rows');
select expect_count('select 1 from employment_events', 0, 'researcher sees no events');
select expect_count('select 1 from stats_workers_by_district()', 0, 'aggregates suppress groups smaller than 5');
reset role; select as_user('00000000-0000-0000-0000-0000000000f1');
select expect_count('select 1 from workers', 0, 'BGMEA admin sees no worker rows');
select expect_count('select 1 from factories', 2, 'BGMEA admin sees factory directory');

-- 4b. incidents
reset role;
insert into auth.users (id,email) values ('00000000-0000-0000-0000-0000000000aa','dife@demo');
insert into users (id,email) values ('00000000-0000-0000-0000-0000000000aa','dife@demo');
insert into user_roles (user_id, role_id) select '00000000-0000-0000-0000-0000000000aa', id from roles where code='dife_officer';
insert into incidents (id,factory_id,occurred_on,kind,severity,summary) values
 ('60000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-00000000000a','2026-01-05','fire','minor','Small fire near a pressing station'),
 ('60000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-00000000000b','2026-02-05','blocked_exit','near_miss','Exit partially blocked by cartons');
select as_user('00000000-0000-0000-0000-0000000000a1');
select expect_count('select 1 from incidents', 1, 'HR-A sees only its own incident');
do $$ begin begin insert into incidents (factory_id,occurred_on,kind,severity,summary) values ('10000000-0000-0000-0000-00000000000b','2026-03-01','fire','minor','Cross factory attempt here'); raise exception 'FAIL cross-factory incident insert'; exception when insufficient_privilege then raise notice 'ok   HR-A cannot report incidents for factory B'; end; end $$;
do $$ begin begin insert into incidents (factory_id,occurred_on,kind,severity,summary,status) values ('10000000-0000-0000-0000-00000000000a','2026-03-01','fire','minor','Self verified attempt here','verified'); raise exception 'FAIL self-verified incident'; exception when insufficient_privilege then raise notice 'ok   factory cannot self-verify an incident'; end; end $$;
do $$ begin update incidents set status='closed' where id='60000000-0000-0000-0000-000000000001'; if found then raise exception 'FAIL factory changed status'; end if; raise notice 'ok   factory cannot change incident status'; end $$;
select reply_to_incident('60000000-0000-0000-0000-000000000001','Corrective steps documented by factory');
reset role; select expect_count($$select 1 from incidents where factory_reply is not null and id='60000000-0000-0000-0000-000000000001'$$, 1, 'factory right of reply recorded');
select as_user('00000000-0000-0000-0000-0000000000b1');
do $$ begin begin perform reply_to_incident('60000000-0000-0000-0000-000000000001','Trying to reply to another factory'); raise exception 'FAIL cross reply'; exception when others then if sqlerrm like 'FAIL%' then raise; end if; raise notice 'ok   HR-B cannot reply to factory A incident'; end; end $$;
reset role; select as_user('00000000-0000-0000-0000-0000000000d1');
select expect_count('select 1 from incidents', 0, 'researcher sees no incident rows');
select expect_count('select 1 from factory_safety_profiles', 0, 'researcher sees no safety profiles');
reset role; select as_user('00000000-0000-0000-0000-0000000000aa');
select expect_count('select 1 from incidents', 2, 'DIFE officer sees all incidents');
update incidents set status='verified' where id='60000000-0000-0000-0000-000000000001';
reset role; select expect_count($$select 1 from incidents where status='verified'$$, 1, 'DIFE officer can review an incident');
select as_user('00000000-0000-0000-0000-0000000000f1');
select expect_count('select 1 from incidents', 2, 'BGMEA admin can read incidents (read-only)');
do $$ begin update incidents set status='closed'; if found then raise exception 'FAIL association changed incident'; end if; raise notice 'ok   BGMEA admin cannot modify incidents'; end $$;

-- 5. admin + audit immutability
reset role; select as_user('00000000-0000-0000-0000-0000000000e1');
select expect_count('select 1 from workers', 2, 'super admin sees all workers');
select log_audit('test.action','workers','x');
select expect_count($$select 1 from audit_logs where action='test.action'$$, 1, 'audit entry written and readable by admin');
select expect_count($$select 1 from audit_logs where action='separation.worker_response'$$, 1, 'worker dispute was audit-logged');
do $$ begin begin delete from audit_logs; raise exception 'FAIL audit deleted'; exception when others then if sqlerrm like 'FAIL%' then raise; end if; raise notice 'ok   audit logs are append-only'; end; end $$;
reset role;

-- 6. phase 4: NID hash uniqueness and document access log (default deny)
reset role;
do $$ begin
  update workers set nid_hash='h-test' where id=(select id from workers order by id limit 1);
  begin update workers set nid_hash='h-test' where id=(select id from workers order by id offset 1 limit 1); raise exception 'FAIL duplicate nid accepted';
  exception when unique_violation then raise notice 'ok   duplicate NID hash is rejected'; end;
end $$;
select as_user('00000000-0000-0000-0000-0000000000b1');
select expect_count('select 1 from worker_document_access_log', 0, 'document access log is not readable by factory users');
do $$ begin begin insert into worker_document_access_log(document_id) values (gen_random_uuid()); raise exception 'FAIL direct log insert'; exception when others then if sqlerrm like 'FAIL%' then raise; end if; raise notice 'ok   access log cannot be written directly'; end; end $$;
reset role;
\echo ALL RLS TESTS PASSED
