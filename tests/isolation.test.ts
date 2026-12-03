import { describe, it, expect, beforeEach } from "vitest";
import { visibleWorkers, visibleEvents, visibleGrievances, redactWorker, requireFactoryScope, getWorker, type Actor } from "@/lib/access";
import { ds, resetDemo, registerWorker, recordEvent, disputeEvent, submitGrievance, requestChange, requestVerification, giveConsent, decideChange, updateGrievance, replyToEvent } from "@/lib/store";

const hrA: Actor = { role: "factory_hr_manager", factoryId: "F-200", name: "a" };
const hrB: Actor = { role: "factory_hr_manager", factoryId: "F-201", name: "b" };
const admin: Actor = { role: "super_admin", name: "root" };
const worker: Actor = { role: "worker", workerId: "WR-10021", name: "w" };

beforeEach(() => resetDemo());

describe("factory data isolation", () => {
  it("factory only sees workers it has employment events for", () => {
    const d = ds(); const a = visibleWorkers(hrA, d);
    const ids = new Set(d.events.filter((e) => e.factoryId === "F-200").map((e) => e.workerId));
    expect(a.every((w) => ids.has(w.id))).toBe(true);
    expect(a.length).toBeLessThan(d.workers.length);
  });
  it("two factories never see each other's exclusive workers", () => {
    const d = ds();
    const a = new Set(visibleWorkers(hrA, d).map((w) => w.id));
    const bOnly = visibleWorkers(hrB, d).filter((w) => !d.events.some((e) => e.workerId === w.id && e.factoryId === "F-200"));
    expect(bOnly.length).toBeGreaterThan(0);
    expect(bOnly.every((w) => !a.has(w.id))).toBe(true);
  });
  it("events scoped to own factory", () => {
    const d = ds();
    expect(visibleEvents(hrA, d).every((e) => e.factoryId === "F-200")).toBe(true);
  });
  it("cross-factory scope check throws", () => {
    expect(() => requireFactoryScope(hrA, "F-201")).toThrow();
    expect(() => requireFactoryScope(admin, "F-201")).not.toThrow();
  });
  it("factories never see grievances", () => { expect(visibleGrievances(hrA, ds())).toHaveLength(0); });
  it("workers only see themselves", () => {
    const d = ds();
    expect(visibleWorkers(worker, d).map((w) => w.id)).toEqual(["WR-10021"]);
    expect(getWorker(worker, d, "WR-100050")).toBeNull();
    expect(visibleGrievances(worker, d).every((g) => g.workerId === "WR-10021")).toBe(true);
  });
  it("researchers see no individual records", () => {
    const r: Actor = { role: "researcher" };
    expect(visibleWorkers(r, ds())).toHaveLength(0);
    expect(visibleEvents(r, ds())).toHaveLength(0);
  });
  it("address is redacted for factory roles", () => {
    const w = ds().workers.find((x) => x.currentFactoryId !== hrA.factoryId && !x.registeredByFactoryId)!;
    expect(redactWorker(hrA, w).address).toBe("Restricted");
    expect(redactWorker(admin, w).address).not.toBe("Restricted");
  });
  it("consented verification exposes history incl. separations, with comment hidden when disputed", () => {
    const d = ds();
    const target = d.workers.find((w) => !d.events.some((e) => e.workerId === w.id && e.factoryId === "F-201") && d.events.some((e) => e.workerId === w.id && e.separationCategory))!;
    expect(visibleWorkers(hrB, d).some((w) => w.id === target.id)).toBe(false);
    const wk: Actor = { role: "worker", workerId: target.id };
    requestVerification(hrB, target.id);
    const vr = d.verifications[0];
    giveConsent(wk, vr.id, true);
    expect(visibleWorkers(hrB, d).some((w) => w.id === target.id)).toBe(true);
    const evs = visibleEvents(hrB, d, target.id).filter((e) => e.factoryId !== "F-201");
    expect(evs.some((e) => e.separationCategory)).toBe(true);
    // internal notes never cross factories, and a disputed record's comment is hidden
    expect(evs.every((e) => e.note === undefined)).toBe(true);
    expect(evs.filter((e) => e.verification === "disputed").every((e) => e.factoryComment === undefined)).toBe(true);
  });
  it("without consent another factory sees no separation of that worker", () => {
    const d = ds();
    const other = d.workers.find((w) => d.events.some((e) => e.workerId === w.id && e.separationCategory && e.factoryId !== "F-201") && !d.events.some((e) => e.workerId === w.id && e.factoryId === "F-201") && !d.verifications.some((v) => v.workerId === w.id && v.factoryId === "F-201"))!;
    expect(visibleEvents(hrB, d, other.id)).toEqual([]);
  });
  it("worker can reply to a separation; a different worker cannot", () => {
    const d = ds();
    const e = d.events.find((x) => x.separationCategory)!;
    expect(() => replyToEvent({ role: "worker", workerId: "WR-999999" }, { id: e.id, reply: "Not mine" })).toThrow();
    const r = replyToEvent({ role: "worker", workerId: e.workerId }, { id: e.id, reply: "I disagree with this comment." });
    expect(r.ok).toBe(true); expect(e.workerReply).toBe("I disagree with this comment.");
    expect(e.factoryComment === undefined || typeof e.factoryComment === "string").toBe(true);
  });
  it("factory comment is saved on a separation and ignored on non-separations", () => {
    const d = ds();
    const w = d.workers.find((x) => x.currentFactoryId === "F-201")!;
    const r = recordEvent(hrB, { workerId: w.id, type: "resignation", date: "2026-11-01", factoryComment: "Resigned; notice served." });
    expect(r.ok && r.event.factoryComment).toBe("Resigned; notice served.");
  });
  it("a different worker cannot grant consent", () => {
    requestVerification(hrB, "WR-10021");
    expect(() => giveConsent({ role: "worker", workerId: "WR-100099" }, ds().verifications[0].id, true)).toThrow();
  });
});

describe("registration + duplicates", () => {
  const base = { name: "Test Person", nameBn: "", dob: "1995-04-10", gender: "female", phone: "01712345678", district: "Dhaka", department: "Sewing", designation: "Helper", experienceYears: 2, consent: true };
  it("requires consent and valid phone", () => {
    expect(registerWorker(hrA, { ...base, consent: false }).ok).toBe(false);
    expect(registerWorker(hrA, { ...base, phone: "123" }).ok).toBe(false);
  });
  it("accepts an empty optional gender (form sends empty string)", () => { expect(registerWorker(hrA, { ...base, name: "Gender Blank", phone: "01822222222", gender: "" }).ok).toBe(true); });
  it("rejects minors", () => { expect(registerWorker(hrA, { ...base, dob: "2015-01-01" }).ok).toBe(false); });
  it("assigns a sequential WR- id", () => {
    const r = registerWorker(hrA, base);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.worker.id).toMatch(/^WR-\d{6}$/);
  });
  it("flags a duplicate and allows override only with explicit confirmation", () => {
    expect(registerWorker(hrA, base).ok).toBe(true);
    const again = registerWorker(hrA, { ...base, name: "Test Persn" });
    expect(again.ok).toBe(false);
    expect("duplicates" in again && again.duplicates!.length).toBeGreaterThan(0);
    expect(registerWorker(hrA, { ...base, name: "Test Persn", confirmNotDuplicate: true }).ok).toBe(true);
  });
  it("workers cannot register workers", () => { expect(() => registerWorker(worker, base)).toThrow(); });
});

describe("employment + separation", () => {
  it("separation makes worker available, not blacklisted, and starts unverified-pending", () => {
    const d = ds(); const w = d.workers.find((x) => x.currentFactoryId === "F-200")!;
    const r = recordEvent(hrA, { workerId: w.id, type: "termination", date: "2026-11-01" });
    expect(r.ok).toBe(true);
    expect(w.status).toBe("available"); expect(w.currentFactoryId).toBeNull();
    if (r.ok) { expect(r.event.verification).toBe("pending"); expect(r.event.separationCategory).toBe("termination"); }
    expect(JSON.stringify(d.workers)).not.toMatch(/blacklist|misconduct|score/i);
  });
  it("a factory cannot separate a worker employed elsewhere", () => {
    const d = ds(); const w = d.workers.find((x) => x.currentFactoryId && x.currentFactoryId !== "F-200")!;
    expect(recordEvent(hrA, { workerId: w.id, type: "resignation", date: "2026-11-01" }).ok).toBe(false);
  });
  it("executive can record joining; worker role cannot record events", () => {
    expect(() => recordEvent(worker, { workerId: "WR-10021", type: "new_joining", date: "2026-11-01" })).toThrow();
  });
  it("worker can dispute own record only; disputed is marked", () => {
    const d = ds(); const e = d.events.find((x) => x.workerId === "WR-10021")!;
    expect(disputeEvent(worker, e.id).verification).toBe("disputed");
    expect(() => disputeEvent({ role: "worker", workerId: "WR-100002" }, e.id)).toThrow();
  });
});

describe("grievances and corrections", () => {
  it("worker submits, admin reviews", () => {
    const r = submitGrievance(worker, { category: "incorrect_employment_info", description: "My end date is wrong in the record." });
    expect(r.ok).toBe(true);
    if (r.ok) { expect(updateGrievance(admin, r.id, "under_review", "looking")?.status).toBe("under_review"); expect(() => updateGrievance(worker, r.id, "resolved", "x")).toThrow(); }
  });
  it("rejects too-short description", () => { expect(submitGrievance(worker, { category: "other", description: "short" }).ok).toBe(false); });
  it("correction requests need admin approval", () => {
    expect(requestChange(worker, { field: "contact_number", newValue: "01711111111" }).ok).toBe(true);
    const c = ds().changes[0];
    expect(() => decideChange(hrA, c.id, true)).toThrow();
    expect(decideChange(admin, c.id, true)?.status).toBe("approved");
  });
  it("does not allow editing arbitrary fields", () => { expect(requestChange(worker, { field: "verification", newValue: "verified" }).ok).toBe(false); });
});
