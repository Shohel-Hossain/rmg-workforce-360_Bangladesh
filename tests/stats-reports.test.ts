import { describe, it, expect } from "vitest";
import { buildDemoDataset } from "@/lib/demo-data";
import { computeNational, computeFactory, suppress } from "@/lib/stats";
import { csvCell, toCsv } from "@/lib/csv";
import { validateUpload } from "@/lib/validation";
import { findDuplicates, normalizePhone } from "@/lib/duplicates";
import { reportAllowed } from "@/lib/reports";

const d = buildDemoDataset();
describe("analytics computed from records", () => {
  it("totals equal record counts", () => {
    const s = computeNational(d);
    expect(s.totals.registered).toBe(d.workers.length);
    expect(s.totals.employed + s.totals.available).toBeLessThanOrEqual(d.workers.length);
    expect(s.totals.retrenchments).toBe(d.events.filter((e) => e.type === "retrenchment").length);
    expect(Object.values(s.byDistrict).reduce((a, b) => a + b, 0)).toBe(d.workers.length);
  });
  it("is deterministic", () => { expect(computeNational(buildDemoDataset())).toEqual(computeNational(buildDemoDataset())); });
  it("factory dashboard counts match", () => {
    const f = computeFactory("F-200", d);
    expect(f.currentlyEmployed).toBe(d.workers.filter((w) => w.currentFactoryId === "F-200").length);
  });
  it("suppresses small cells", () => { expect(suppress({ a: 2, b: 9 })).toEqual([{ name: "b", value: 9 }]); });
  it("demo membership is never marked verified", () => { expect(d.factories.some((f) => f.membershipVerified)).toBe(false); });
});
describe("exports", () => {
  it("neutralises CSV formula injection", () => { expect(csvCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)"); expect(csvCell("a,b")).toBe('"a,b"'); });
  it("builds csv", () => { expect(toCsv([{ a: 1, b: "x" }])).toContain("a,b\r\n1,x"); });
});
describe("report permissions", () => {
  it("restricts reports by role", () => {
    expect(reportAllowed("researcher", "national_summary")).toBe(false);
    expect(reportAllowed("super_admin", "national_summary")).toBe(true);
    expect(reportAllowed("factory_hr_manager", "national_summary")).toBe(false);
    expect(reportAllowed("factory_hr_manager", "factory_workforce")).toBe(true);
    expect(reportAllowed("worker", "worker_history")).toBe(true);
    expect(reportAllowed("bgmea_admin", "worker_history")).toBe(false);
  });
});
describe("uploads and matching", () => {
  it("validates uploads", () => {
    expect(validateUpload({ type: "application/pdf", size: 1000, name: "a.pdf" })).toBeNull();
    expect(validateUpload({ type: "application/x-msdownload", size: 1000, name: "a.exe" })).not.toBeNull();
    expect(validateUpload({ type: "image/png", size: 9e6, name: "a.png" })).not.toBeNull();
    expect(validateUpload({ type: "image/png", size: 10, name: "../a.png" })).not.toBeNull();
  });
  it("normalises phone formats", () => { expect(normalizePhone("+8801712345678")).toBe(normalizePhone("01712345678")); });
  it("finds same-phone duplicates", () => { const w = d.workers[4]; expect(findDuplicates({ name: "Zzz Other", dob: "1990-01-01", phone: w.phone }, d.workers).length).toBe(0); expect(findDuplicates({ name: w.name, dob: w.dob, phone: w.phone }, d.workers)[0].worker.id).toBe(w.id); });
});

describe("demo data integrity", () => {
  it("has no future-dated events and joinings precede separations per worker/factory", () => {
    expect(d.events.every((e) => e.date <= "2026-11-30")).toBe(true);
    for (const w of d.workers.slice(0, 200)) {
      const evs = d.events.filter((e) => e.workerId === w.id);
      for (const sep of evs.filter((e) => e.separationCategory)) {
        const join = evs.filter((e) => e.type === "new_joining" && e.factoryId === sep.factoryId && e.date <= sep.date);
        expect(join.length).toBeGreaterThan(0);
      }
    }
  });
  it("employed workers have a current factory and available workers do not", () => {
    expect(d.workers.filter((w) => w.status === "employed").every((w) => w.currentFactoryId)).toBe(true);
    expect(d.workers.filter((w) => w.status !== "employed").every((w) => !w.currentFactoryId)).toBe(true);
  });
});
