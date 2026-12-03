import { seesFullProfile } from "./access";
import { hashNid } from "./nid-server";
import { nidLast4 } from "./nid";
import { buildDemoDataset, type DemoDataset } from "./demo-data";
import type { Actor } from "./access";
import { assertCan, ForbiddenError } from "./rbac";
import { findDuplicates } from "./duplicates";
import { eventReplySchema, workerRegistrationSchema, workerProfileUpdateSchema, idCardSchema, grievanceSchema, changeRequestSchema, employmentEventSchema, incidentSchema, replySchema } from "./validation";
import { DISTRICT_DIVISION } from "./geo";
import type { EventType, SeparationCategory, Worker, Incident, IncidentStatus } from "./types";

/** In-memory demo store. NEVER connects to a production database. Resets on server restart. */
const g = globalThis as unknown as { __rmgDemo?: DemoDataset };
export function ds(): DemoDataset { return (g.__rmgDemo ??= buildDemoDataset()); }
export function resetDemo() { g.__rmgDemo = buildDemoDataset(); }

function log(a: Actor, action: string, entity: string) {
  const d = ds();
  d.audit.unshift({ id: (d.audit[0]?.id ?? 0) + 1, at: new Date().toISOString(), actor: a.name ?? "demo", role: a.role, action, entity });
}
function notify(title: string, body: string) {
  ds().notifications.unshift({ id: `N-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, title, body, at: new Date().toISOString(), read: false, channel: "in_app", delivery: "delivered" });
}

export function registerWorker(a: Actor, raw: unknown) {
  assertCan(a.role, "workers:create");
  const p = workerRegistrationSchema.safeParse(raw);
  if (!p.success) return { ok: false as const, errors: p.error.flatten().fieldErrors };
  const d = ds();
  const dups = findDuplicates({ name: p.data.name, dob: p.data.dob, phone: p.data.phone, district: p.data.district }, d.workers);
  if (dups.length && (raw as { confirmNotDuplicate?: boolean }).confirmNotDuplicate !== true) return { ok: false as const, duplicates: dups };
  const nidHash = p.data.nid ? hashNid(p.data.nid) : undefined;
  if (nidHash && d.workers.some((x) => x.nidHash === nidHash)) return { ok: false as const, errors: { nid: ["This NID / birth registration number is already registered. Search the registry instead of creating a second record."] } };
  const r_ = raw as { hasNidFront?: boolean; hasNidBack?: boolean };
  const max = d.workers.reduce((m, w) => Math.max(m, Number(w.id.slice(3))), 100000);
  const id = `WR-${max + 1}`;
  const w: Worker = {
    id, code: id, name: p.data.name, nameBn: p.data.nameBn ?? "", dob: p.data.dob, gender: p.data.gender ?? "female", phone: p.data.phone,
    district: p.data.district, division: DISTRICT_DIVISION[p.data.district], upazila: p.data.upazila ?? "", address: p.data.address ?? "", education: p.data.education ?? "None recorded", skills: [],
    jobCategory: "Garment Operative", department: p.data.department, designation: p.data.designation, experienceYears: p.data.experienceYears,
    status: "available", verification: "pending", registeredAt: new Date().toISOString().slice(0, 10), currentFactoryId: null, lastFactoryId: null,
    nidLast4: p.data.nid ? nidLast4(p.data.nid) : undefined, nidHash, fatherName: p.data.fatherName || undefined, motherName: p.data.motherName || undefined,
    permanentAddress: p.data.permanentAddress || undefined, emergencyName: p.data.emergencyName || undefined, emergencyRelation: p.data.emergencyRelation || undefined,
    emergencyPhone: p.data.emergencyPhone, wageMethod: p.data.wageMethod, bloodGroup: p.data.bloodGroup,
    registeredByFactoryId: a.factoryId ?? undefined,
    docs: { photo: !!p.data.hasPhoto, nidFront: r_.hasNidFront === true, nidBack: r_.hasNidBack === true },
  };
  d.workers.unshift(w);
  log(a, "worker.create", id); notify("New worker registration", `${id} registered (pending verification).`);
  return { ok: true as const, worker: w };
}

/** HR completes or corrects a worker's profile. Blank fields leave the value unchanged. Only the employing or registering factory (or an admin) may do this. */
export function updateWorkerProfile(a: Actor, id: string, raw: unknown) {
  assertCan(a.role, "workers:update");
  const d = ds(); const w = d.workers.find((x) => x.id === id);
  if (!w || !seesFullProfile(a, w)) throw new ForbiddenError("Not your worker");
  const p = workerProfileUpdateSchema.safeParse(raw);
  if (!p.success) return { ok: false as const, errors: p.error.flatten().fieldErrors };
  if (p.data.nid) {
    const h = hashNid(p.data.nid);
    if (d.workers.some((x) => x.id !== w.id && x.nidHash === h)) return { ok: false as const, errors: { nid: ["This NID / birth registration number belongs to another record."] } };
    w.nidHash = h; w.nidLast4 = nidLast4(p.data.nid);
  }
  const r_ = raw as { hasNidFront?: boolean; hasNidBack?: boolean };
  const set = <K extends "fatherName" | "motherName" | "permanentAddress" | "emergencyName" | "emergencyRelation" | "emergencyPhone" | "wageMethod" | "upazila" | "address" | "education">(k: K, v: Worker[K] | undefined) => { if (v) w[k] = v; };
  set("fatherName", p.data.fatherName); set("motherName", p.data.motherName); set("permanentAddress", p.data.permanentAddress);
  set("emergencyName", p.data.emergencyName); set("emergencyRelation", p.data.emergencyRelation); set("emergencyPhone", p.data.emergencyPhone);
  set("wageMethod", p.data.wageMethod); if (p.data.bloodGroup) w.bloodGroup = p.data.bloodGroup; set("upazila", p.data.upazila); set("address", p.data.address);
  if (p.data.education && p.data.education !== "None recorded") w.education = p.data.education;
  w.docs = { photo: w.docs?.photo || !!p.data.hasPhoto, nidFront: w.docs?.nidFront || r_.hasNidFront === true, nidBack: w.docs?.nidBack || r_.hasNidBack === true };
  log(a, "worker.profile_update", id);
  return { ok: true as const, worker: w };
}

const addMonths = (iso: string, m: number) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + m); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); };
/** A factory issues an ID card in its own name, only for a worker it currently employs. A new card replaces the old one (audit-logged). */
export function issueIdCard(a: Actor, raw: unknown) {
  assertCan(a.role, "workers:update");
  if (!a.factoryId) throw new ForbiddenError("No factory scope");
  const p = idCardSchema.safeParse(raw);
  if (!p.success) return { ok: false as const, errors: p.error.flatten().fieldErrors };
  const d = ds(); const w = d.workers.find((x) => x.id === p.data.workerId); const f = d.factories.find((x) => x.id === a.factoryId);
  if (!w || !f) return { ok: false as const, errors: { workerId: ["Worker not found"] } };
  if (w.currentFactoryId !== a.factoryId) return { ok: false as const, errors: { workerId: ["An ID card can only be issued for a worker currently employed at your factory"] } };
  const issuedOn = new Date().toISOString().slice(0, 10);
  w.idCard = { factoryId: f.id, serial: `${f.code}-${w.id.slice(3)}-${String(Date.now() % 1000).padStart(3, "0")}`, issuedOn, expiresOn: addMonths(issuedOn, p.data.months) };
  log(a, "worker.id_card_issue", w.id);
  return { ok: true as const, worker: w };
}

const SEP_MAP: Partial<Record<EventType, SeparationCategory>> = { resignation: "voluntary_resignation", termination: "termination", retrenchment: "retrenchment", factory_closure: "factory_closure", contract_expiration: "contract_expiration" };
export function recordEvent(a: Actor, raw: unknown) {
  assertCan(a.role, "employment:write:factory");
  if (!a.factoryId) throw new ForbiddenError("No factory scope");
  const p = employmentEventSchema.safeParse(raw);
  if (!p.success) return { ok: false as const, errors: p.error.flatten().fieldErrors };
  const d = ds();
  const w = d.workers.find((x) => x.id === p.data.workerId);
  if (!w) return { ok: false as const, errors: { workerId: ["Worker not found"] } };
  const sepCat = SEP_MAP[p.data.type];
  if (sepCat) assertCan(a.role, "separation:write:factory");
  // a factory may only end a job it recorded
  if (sepCat && w.currentFactoryId !== a.factoryId) return { ok: false as const, errors: { workerId: ["Worker is not currently employed at your factory"] } };
  const ev = { id: `EV-${String(d.events.length + 1).padStart(5, "0")}`, workerId: w.id, factoryId: a.factoryId, type: p.data.type, date: p.data.date, submittedBy: a.name ?? "factory_hr", verification: "pending" as const, notified: true, note: p.data.note, factoryComment: sepCat ? (p.data.factoryComment || undefined) : undefined, separationCategory: sepCat };
  d.events.push(ev);
  if (p.data.type === "new_joining" || p.data.type === "re_employment") { w.currentFactoryId = a.factoryId; w.status = "employed"; }
  if (sepCat) { w.lastFactoryId = a.factoryId; w.currentFactoryId = null; w.status = "available"; } // never "blacklisted": separation just means available
  log(a, `event.${p.data.type}`, w.id); notify("Employment record submitted", `${p.data.type} recorded for ${w.id}; worker notified.`);
  return { ok: true as const, event: ev };
}
export function disputeEvent(a: Actor, eventId: string) {
  const e = ds().events.find((x) => x.id === eventId);
  if (!e || a.role !== "worker" || e.workerId !== a.workerId) throw new ForbiddenError("Not your record");
  e.verification = "disputed"; log(a, "event.dispute", eventId); notify("Worker dispute", `${eventId} disputed by worker.`);
  return e;
}
/** The worker's right of reply on a separation recorded about them. Does not change the factory's comment. */
export function replyToEvent(a: Actor, raw: unknown) {
  const p = eventReplySchema.safeParse(raw);
  if (!p.success) return { ok: false as const, errors: p.error.flatten().fieldErrors };
  const e = ds().events.find((x) => x.id === p.data.id);
  if (!e || a.role !== "worker" || e.workerId !== a.workerId) throw new ForbiddenError("Not your record");
  if (!e.separationCategory) return { ok: false as const, errors: { reply: ["Replies are for separation records"] } };
  e.workerReply = p.data.reply; log(a, "event.reply", e.id); notify("Worker reply", `${e.id}: the worker added a reply.`);
  return { ok: true as const };
}
export function submitGrievance(a: Actor, raw: unknown) {
  assertCan(a.role, "grievance:submit");
  const p = grievanceSchema.safeParse(raw);
  if (!p.success || !a.workerId) return { ok: false as const, errors: p.success ? { form: ["No worker profile"] } : p.error.flatten().fieldErrors };
  const d = ds(); const id = `GR-${1001 + d.grievances.length}`;
  d.grievances.unshift({ id, workerId: a.workerId, category: p.data.category, description: p.data.description, status: "submitted", createdAt: new Date().toISOString().slice(0, 10), reviewer: null, resolution: null, history: [{ at: new Date().toISOString(), actor: "worker", status: "submitted", note: "Ticket opened" }] });
  log(a, "grievance.create", id); notify("Grievance update", `${id} submitted.`);
  return { ok: true as const, id };
}
export function updateGrievance(a: Actor, id: string, status: import("./types").GrievanceStatus, note: string) {
  assertCan(a.role, "grievance:review");
  const gr = ds().grievances.find((x) => x.id === id); if (!gr) return null;
  gr.status = status; gr.reviewer = a.name ?? "reviewer"; if (status === "resolved") gr.resolution = note;
  gr.history.push({ at: new Date().toISOString(), actor: a.role, status, note }); log(a, "grievance.update", id); return gr;
}
export function appealGrievance(a: Actor, id: string) {
  const gr = ds().grievances.find((x) => x.id === id);
  if (!gr || gr.workerId !== a.workerId) throw new ForbiddenError("Not your ticket");
  if (!["resolved", "rejected"].includes(gr.status)) return { ok: false as const, error: "Only closed tickets can be appealed" };
  gr.status = "appealed"; gr.history.push({ at: new Date().toISOString(), actor: "worker", status: "appealed", note: "Appeal filed" }); log(a, "grievance.appeal", id);
  return { ok: true as const };
}
export function requestChange(a: Actor, raw: unknown) {
  assertCan(a.role, "changes:request");
  const p = changeRequestSchema.safeParse(raw);
  if (!p.success || !a.workerId) return { ok: false as const, errors: p.success ? { form: ["No profile"] } : p.error.flatten().fieldErrors };
  const d = ds(); d.changes.unshift({ id: `CR-${d.changes.length + 1}`, workerId: a.workerId, field: p.data.field, oldValue: "(current)", newValue: p.data.newValue, status: "pending" });
  log(a, "profile.change_request", a.workerId); notify("Profile correction", `Change requested by ${a.workerId}.`);
  return { ok: true as const };
}
export function decideChange(a: Actor, id: string, approve: boolean) {
  assertCan(a.role, "changes:approve");
  const c = ds().changes.find((x) => x.id === id); if (!c) return null;
  c.status = approve ? "approved" : "rejected"; log(a, `change.${c.status}`, id); return c;
}
export function requestVerification(a: Actor, workerId: string) {
  assertCan(a.role, "verification:request");
  if (!a.factoryId) throw new ForbiddenError();
  const d = ds(); if (!d.workers.some((w) => w.id === workerId)) return { ok: false as const, error: "Worker not found" };
  d.verifications.unshift({ id: `VR-${d.verifications.length + 1}`, workerId, factoryId: a.factoryId, consent: false, status: "pending", at: new Date().toISOString().slice(0, 10) });
  log(a, "verification.request", workerId); notify("Employment verification", `Verification requested for ${workerId}; awaiting worker consent.`);
  return { ok: true as const };
}
export function giveConsent(a: Actor, id: string, allow: boolean) {
  const v = ds().verifications.find((x) => x.id === id);
  if (!v || a.role !== "worker" || v.workerId !== a.workerId) throw new ForbiddenError("Not your request");
  v.consent = allow; v.status = allow ? "approved" : "denied"; log(a, allow ? "consent.grant" : "consent.deny", id); return v;
}
export function verifyWorker(a: Actor, id: string) {
  assertCan(a.role, "workers:verify");
  const w = ds().workers.find((x) => x.id === id); if (!w) return null; w.verification = "verified"; log(a, "worker.verify", id); return w;
}

export function logAudit(a: Actor, action: string, entity: string) { log(a, action, entity); }

export function reportIncident(a: Actor, raw: unknown) {
  assertCan(a.role, "incidents:report");
  const p = incidentSchema.safeParse(raw);
  if (!p.success) return { ok: false as const, errors: p.error.flatten().fieldErrors };
  // Factory roles can only report for their own factory; inspectors/admins must name one.
  const factoryId = a.factoryId ?? p.data.factoryId;
  if (!factoryId) return { ok: false as const, errors: { factoryId: ["Choose a factory"] } };
  if (a.factoryId && p.data.factoryId && p.data.factoryId !== a.factoryId) throw new ForbiddenError("Cross-factory report denied");
  const d = ds(); if (!d.factories.some((f) => f.id === factoryId)) return { ok: false as const, errors: { factoryId: ["Factory not found"] } };
  const inc: Incident = {
    id: `INC-${String(d.incidents.length + 1).padStart(4, "0")}`, factoryId, date: p.data.date, kind: p.data.kind, severity: p.data.severity,
    status: "reported", source: a.factoryId ? "factory_self_report" : "inspection", floor: p.data.floor, injuries: p.data.injuries, fatalities: p.data.fatalities,
    summary: p.data.summary, cause: null, remediation: [], reply: null, reportedAt: new Date().toISOString(),
  };
  d.incidents.unshift(inc); log(a, "incident.report", inc.id); notify("Incident reported", `${inc.id} recorded as reported (not yet verified).`);
  return { ok: true as const, incident: inc };
}
/** Right of reply: the factory may attach its own response to any incident recorded against it. */
export function replyIncident(a: Actor, raw: unknown) {
  assertCan(a.role, "incidents:reply");
  const p = replySchema.safeParse(raw);
  if (!p.success) return { ok: false as const, errors: p.error.flatten().fieldErrors };
  const inc = ds().incidents.find((i) => i.id === p.data.id);
  if (!inc || inc.factoryId !== a.factoryId) throw new ForbiddenError("Not your factory's incident");
  inc.reply = p.data.reply; log(a, "incident.reply", inc.id); return { ok: true as const };
}
export function reviewIncident(a: Actor, id: string, status: IncidentStatus) {
  assertCan(a.role, "incidents:review");
  const inc = ds().incidents.find((i) => i.id === id); if (!inc) return null;
  inc.status = status; if (status === "closed") inc.remediation.forEach((r) => (r.done = true));
  log(a, `incident.${status}`, id); return inc;
}
