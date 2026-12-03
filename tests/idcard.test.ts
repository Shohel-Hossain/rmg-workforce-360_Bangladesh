import { describe, it, expect, beforeEach } from "vitest";
import { cardStatus, accentFor, monogram } from "@/lib/idcard";
import { ds, resetDemo, issueIdCard, registerWorker } from "@/lib/store";
import { redactWorker, seesFullProfile, type Actor } from "@/lib/access";

const hrA: Actor = { role: "factory_hr_manager", factoryId: "F-200", name: "a" };
const hrB: Actor = { role: "factory_hr_manager", factoryId: "F-201", name: "b" };
const gov: Actor = { role: "government_admin", name: "g" };
beforeEach(() => resetDemo());
const employed = (f: string) => ds().workers.find((w) => w.currentFactoryId === f)!;

describe("ID card status", () => {
  it("valid, expired, previous employer, none", () => {
    expect(cardStatus({ currentFactoryId: "F-200", idCard: { factoryId: "F-200", serial: "x", issuedOn: "2026-01-01", expiresOn: "2026-12-31" } }, "2026-06-01")).toBe("valid");
    expect(cardStatus({ currentFactoryId: "F-200", idCard: { factoryId: "F-200", serial: "x", issuedOn: "2025-01-01", expiresOn: "2025-12-31" } }, "2026-06-01")).toBe("expired");
    expect(cardStatus({ currentFactoryId: "F-201", idCard: { factoryId: "F-200", serial: "x", issuedOn: "2026-01-01", expiresOn: "2026-12-31" } }, "2026-06-01")).toBe("previous_employer");
    expect(cardStatus({ currentFactoryId: null })).toBe("none");
  });
  it("each factory has its own accent and monogram", () => { expect(accentFor("F-200")).toMatch(/^#/); expect(monogram({ name: "Meghna Knit Wear" })).toBe("MK"); });
});

describe("issuing a card", () => {
  it("is issued in the employing factory's name with the chosen validity", () => {
    const w = employed("F-200"); const r = issueIdCard(hrA, { workerId: w.id, months: 12 }); expect(r.ok).toBe(true);
    expect(w.idCard!.factoryId).toBe("F-200"); expect(w.idCard!.serial.startsWith(ds().factories.find((f) => f.id === "F-200")!.code)).toBe(true);
    expect(w.idCard!.expiresOn > w.idCard!.issuedOn).toBe(true); expect(cardStatus(w)).toBe("valid");
    expect(ds().audit.some((x) => x.action === "worker.id_card_issue" && x.entity === w.id)).toBe(true);
  });
  it("another factory cannot issue for a worker it does not employ; bad validity is refused", () => {
    const w = employed("F-200"); expect(issueIdCard(hrB, { workerId: w.id, months: 12 }).ok).toBe(false);
    expect(issueIdCard(hrA, { workerId: w.id, months: 5 }).ok).toBe(false);
  });
  it("admins and a worker without an employer cannot get a card issued", () => {
    expect(() => issueIdCard(gov, { workerId: employed("F-200").id, months: 12 })).toThrow();
    const r = registerWorker(hrA, { name: "Free Agent", dob: "1995-04-12", phone: "01712345678", district: "Gazipur", department: "Sewing", designation: "Op", experienceYears: 1, consent: true }); if (!r.ok || !("worker" in r)) throw new Error("x");
    expect(issueIdCard(hrA, { workerId: r.worker.id, months: 12 }).ok).toBe(false);
  });
  it("a card from the old factory stops being valid when the worker moves, and the new factory issues its own", () => {
    const w = employed("F-200"); issueIdCard(hrA, { workerId: w.id, months: 12 });
    w.currentFactoryId = "F-201"; expect(cardStatus(w)).toBe("previous_employer");
    issueIdCard(hrB, { workerId: w.id, months: 6 }); expect(w.idCard!.factoryId).toBe("F-201"); expect(cardStatus(w)).toBe("valid");
  });
});

describe("blood group privacy", () => {
  it("is stored when given and visible only to the employing factory, admins and the worker", () => {
    const w = employed("F-200"); w.bloodGroup = "O+";
    expect(redactWorker(hrA, w).bloodGroup).toBe("O+"); expect(redactWorker(gov, w).bloodGroup).toBe("O+");
    expect(redactWorker(hrB, w).bloodGroup).toBeUndefined(); expect(seesFullProfile(hrB, w)).toBe(false);
  });
  it("is optional and validated at registration", () => {
    const base = { name: "Blood Test", dob: "1995-04-12", phone: "01712345678", district: "Gazipur", department: "Sewing", designation: "Op", experienceYears: 1, consent: true };
    expect(registerWorker(hrA, { ...base, bloodGroup: "Z+" }).ok).toBe(false);
    const ok = registerWorker(hrA, { ...base, bloodGroup: "AB-" }); expect(ok.ok).toBe(true); if (ok.ok && "worker" in ok) expect(ok.worker.bloodGroup).toBe("AB-");
  });
});
