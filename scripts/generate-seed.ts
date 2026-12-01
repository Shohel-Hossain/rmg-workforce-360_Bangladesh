/**
 * Generates supabase/seed.sql from the deterministic FICTIONAL demo dataset.
 * Usage: npx tsx scripts/generate-seed.ts > supabase/seed.sql
 * Run the result ONLY against a demo/staging database, never production.
 */
import { buildDemoDataset } from "../src/lib/demo-data";
const q = (s: string | null | undefined) => (s == null ? "null" : `'${String(s).replace(/'/g, "''")}'`);
const ds = buildDemoDataset();
const fid = (id: string) => `(select id from factories where factory_code = ${q("FC-" + (1001 + Number(id.slice(2)) - 200))})`;
const out: string[] = ["-- DEMO SEED: fictional data only. Do NOT run in production.", "begin;"];
for (const f of ds.factories) out.push(`insert into factories (factory_code,name,name_bn,membership_ref,membership_verified,address,district,division,factory_type,product_categories,worker_count_declared,hr_contact_name,is_active,verification) values (${q(f.code)},${q(f.name)},${q(f.nameBn)},${q(f.membership + " (declared, unverified)")},false,${q(f.address)},${q(f.district)},${q(f.division)},${q(f.type)},array[${f.products.map(q).join(",")}],${f.declaredWorkers},${q(f.hrContact)},${f.active},${q(f.verification)}) on conflict (factory_code) do nothing;`);
for (const f of ds.factories) out.push(`insert into factory_safety_profiles (factory_id,floors,exits,fire_alarm,sprinklers,last_fire_drill,last_inspection,structural_certificate,verified,latitude,longitude) select id,${f.safety.floors},${f.safety.exits},${f.safety.fireAlarm},${f.safety.sprinklers},${q(f.safety.lastFireDrill)},${q(f.safety.lastInspection)},${q(f.safety.structuralCertificate)},false,${f.lat},${f.lng} from factories where factory_code=${q(f.code)} on conflict do nothing;`);
for (const i of ds.incidents) { const f = ds.factories.find((x) => x.id === i.factoryId)!; out.push(`insert into incidents (incident_code,factory_id,occurred_on,kind,severity,status,source,floor,injuries,fatalities,summary,preliminary_cause,remediation,factory_reply) select ${q("DEMO-" + i.id)}, id, ${q(i.date)}, ${q(i.kind)}, ${q(i.severity)}, ${q(i.status)}, ${q(i.source)}, ${i.floor}, ${i.injuries}, ${i.fatalities}, ${q(i.summary)}, ${q(i.cause)}, ${q(JSON.stringify(i.remediation))}::jsonb, ${q(i.reply)} from factories where factory_code=${q(f.code)} on conflict do nothing;`); }
for (const w of ds.workers) {
  out.push(`insert into workers (worker_code,full_name,name_bn,date_of_birth,gender,contact_number,district,upazila,education,job_category,department,designation,experience_months,status,verification,consent_given_at,registered_at) values (${q(w.id)},${q(w.name)},${q(w.nameBn)},${q(w.dob)},${q(w.gender)},${q(w.phone)},${q(w.district)},${q(w.upazila)},${q(w.education)},${q(w.jobCategory)},${q(w.department)},${q(w.designation)},${w.experienceYears * 12},${q(w.status)},${q(w.verification)},now(),${q(w.registeredAt)}) on conflict (worker_code) do nothing;`);
  for (const s of w.skills) out.push(`insert into worker_skills (worker_id,skill) select id,${q(s)} from workers where worker_code=${q(w.id)} on conflict do nothing;`);
  if (w.currentFactoryId) out.push(`insert into employment_records (worker_id,factory_id,start_date,is_current,verification,department,designation) select w.id, ${fid(w.currentFactoryId)}, ${q(w.registeredAt)}, true, 'verified', ${q(w.department)}, ${q(w.designation)} from workers w where w.worker_code=${q(w.id)} on conflict do nothing;`);
}
for (const e of ds.events) out.push(`insert into employment_events (worker_id,factory_id,event_type,effective_date,verification) select w.id, ${fid(e.factoryId)}, ${q(e.type)}, ${q(e.date)}, ${q(e.verification)} from workers w where w.worker_code=${q(e.workerId)};`);
for (const g of ds.grievances) out.push(`insert into grievances (worker_id,category,description,status) select id, ${q(g.category)}, ${q(g.description)}, ${q(g.status)} from workers where worker_code=${q(g.workerId)};`);
out.push("commit;");
console.log(out.join("\n"));
