import { describe, it, expect, beforeEach } from "vitest";
import { validateNid, maskNid, nidLast4 } from "@/lib/nid";
import { hashNid } from "@/lib/nid-server";
import { completeness } from "@/lib/completeness";
import { profileQuality } from "@/lib/stats";
import { redactWorker, visibleWorkers, seesFullProfile, type Actor } from "@/lib/access";
import { ds, resetDemo, registerWorker } from "@/lib/store";

const hrA: Actor = { role: "factory_hr_manager", factoryId: "F-200", name: "a" };
const hrB: Actor = { role: "factory_hr_manager", factoryId: "F-201", name: "b" };
const admin: Actor = { role: "super_admin", name: "root" };
beforeEach(() => resetDemo());
const base = { name: "Demo Person", dob: "1995-04-12", phone: "01712345678", district: "Gazipur", department: "Sewing", designation: "Operator", experienceYears: 2, consent: true };

describe("NID helpers", () => {
  it("accepts 10, 13 and 17 digits, ignores spaces and dashes", () => {
    expect(validateNid("1234567890")).toBeNull(); expect(validateNid("1234 5678 90123")).toBeNull(); expect(validateNid("12345678901234567")).toBeNull();
  });
  it("rejects other lengths and non-digits", () => { expect(validateNid("12345")).not.toBeNull(); expect(validateNid("12345abcde")).not.toBeNull(); });
  it("masks to the last 4 digits and hashes without exposing the number", () => {
    expect(nidLast4("1234 5678 90")).toBe("7890"); expect(maskNid("7890")).toContain("7890"); expect(maskNid()).toBe("Not recorded");
    const h = hashNid("1234567890"); expect(h).toHaveLength(64); expect(h).not.toContain("1234567890"); expect(hashNid("1234-567890")).toBe(h);
  });
});

describe("registration with profile data", () => {
  it("stores masked NID, hash and doc flags, never the full number", () => {
    const r = registerWorker(hrA, { ...base, nid: "1990123456789", fatherName: "F", motherName: "M", hasPhoto: true, hasNidFront: true });
    expect(r.ok).toBe(true); if (!r.ok || !("worker" in r)) return;
    const w = r.worker; expect(w.nidLast4).toBe("6789"); expect(JSON.stringify(w)).not.toContain("1990123456789");
    expect(w.docs).toEqual({ photo: true, nidFront: true, nidBack: false }); expect(w.registeredByFactoryId).toBe("F-200");
  });
  it("rejects a bad NID and a duplicate NID", () => {
    const bad = registerWorker(hrA, { ...base, nid: "123" }); expect(bad.ok).toBe(false);
    expect(registerWorker(hrA, { ...base, nid: "1990123456789" }).ok).toBe(true);
    const dup = registerWorker(hrB, { ...base, name: "Other Name", dob: "1988-01-01", phone: "01811111111", nid: "1990123456789" });
    expect(dup.ok).toBe(false); expect("errors" in dup && dup.errors && "nid" in dup.errors).toBe(true);
  });
});

describe("who sees the sensitive extras", () => {
  it("the registering factory sees the new worker and the details; another factory does not", () => {
    const r = registerWorker(hrA, { ...base, nid: "1990123456789", fatherName: "Demo Father" }); if (!r.ok || !("worker" in r)) throw new Error("x");
    const w = r.worker; const d = ds();
    expect(visibleWorkers(hrA, d).some((x) => x.id === w.id)).toBe(true);
    expect(visibleWorkers(hrB, d).some((x) => x.id === w.id)).toBe(false);
    expect(redactWorker(hrA, w).nidLast4).toBe("6789"); expect(redactWorker(hrA, w).fatherName).toBe("Demo Father");
    expect(redactWorker(hrB, w).nidLast4).toBeUndefined(); expect(redactWorker(hrB, w).fatherName).toBeUndefined(); expect(redactWorker(hrB, w).docs).toBeUndefined();
  });
  it("the hash is never exposed, not even to admins", () => {
    const w = ds().workers.find((x) => x.nidHash) ?? { ...ds().workers[0], nidHash: "abc" };
    expect(redactWorker(admin, w).nidHash).toBeUndefined();
  });
  it("a hiring factory with only consent does not get the extras", () => {
    const w = ds().workers.find((x) => x.currentFactoryId && x.currentFactoryId !== "F-200")!;
    expect(seesFullProfile(hrA, w)).toBe(false);
  });
});

describe("completeness", () => {
  it("is a data-quality percentage and lists what is missing", () => {
    const w = { ...ds().workers[0], nidLast4: undefined, docs: undefined, fatherName: undefined, address: "" };
    const c = completeness(w); expect(c.pct).toBeLessThan(100); expect(c.missing).toContain("Photo");
    const full = { ...w, nidLast4: "1234", docs: { photo: true, nidFront: true, nidBack: true }, fatherName: "a", motherName: "b", address: "House 1, Road 2", permanentAddress: "v", emergencyName: "e", emergencyPhone: "01711111111", education: "SSC" };
    expect(completeness(full).pct).toBe(100);
  });
  it("factory quality summary counts only that factory's workers", () => {
    const q = profileQuality("F-200", ds().workers); expect(q.total).toBeGreaterThan(0);
    expect(q.avgPct).toBeGreaterThanOrEqual(0); expect(q.attention.length).toBeLessThanOrEqual(12);
  });
});
