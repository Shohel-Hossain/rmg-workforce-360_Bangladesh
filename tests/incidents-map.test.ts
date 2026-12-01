import { describe, it, expect, beforeEach } from "vitest";
import { ds, resetDemo, reportIncident, replyIncident, reviewIncident } from "@/lib/store";
import { visibleIncidents, type Actor } from "@/lib/access";
import { can } from "@/lib/rbac";
import { buildMapPoints, mapModeFor } from "@/lib/mapdata";
import { clusterPoints } from "@/lib/cluster";
import { buildDemoDataset } from "@/lib/demo-data";
import { INCIDENT_CLASS } from "@/lib/types";

const hrA: Actor = { role: "factory_hr_manager", factoryId: "F-200", name: "a" };
const hrExec: Actor = { role: "factory_hr_executive", factoryId: "F-200", name: "e" };
const hrB: Actor = { role: "factory_hr_manager", factoryId: "F-201", name: "b" };
const dife: Actor = { role: "dife_officer", name: "d" };
const bgmea: Actor = { role: "bgmea_admin", name: "g" };
const researcher: Actor = { role: "researcher" };
const worker: Actor = { role: "worker", workerId: "WR-10021" };
const proj = (lng: number, lat: number): [number, number] => [lng * 10, lat * 10];
const base = { kind: "fire", severity: "minor", date: "2026-10-01", floor: 2, injuries: 0, fatalities: 0, summary: "Small fire near a pressing station." };
beforeEach(() => resetDemo());

describe("dataset", () => {
  const d = buildDemoDataset();
  it("has many fictional factories with in-country coordinates", () => {
    expect(d.factories.length).toBe(120);
    expect(d.factories.every((f) => f.lat > 20.5 && f.lat < 26.7 && f.lng > 88 && f.lng < 92.8)).toBe(true);
    expect(d.factories.every((f) => !f.safety.verified)).toBe(true); // declared only
    expect(new Set(d.factories.map((f) => f.id)).size).toBe(120);
  });
  it("incidents are fictional, dated in the past and reference real factories", () => {
    expect(d.incidents.length).toBeGreaterThan(50);
    const ids = new Set(d.factories.map((f) => f.id));
    expect(d.incidents.every((i) => ids.has(i.factoryId) && i.date <= "2026-11-30" && i.floor >= 1)).toBe(true);
    expect(d.incidents.every((i) => i.fatalities === 0 || i.severity === "critical")).toBe(true);
  });
  it("classifies kinds as incident, hazard or compliance report", () => {
    expect(INCIDENT_CLASS.fire).toBe("incident"); expect(INCIDENT_CLASS.blocked_exit).toBe("hazard"); expect(INCIDENT_CLASS.compliance_violation).toBe("violation");
  });
});

describe("incident access control", () => {
  it("factories see only their own incidents; authorised bodies see all; others none", () => {
    const d = ds();
    expect(visibleIncidents(hrA, d).every((i) => i.factoryId === "F-200")).toBe(true);
    expect(visibleIncidents(hrB, d).every((i) => i.factoryId === "F-201")).toBe(true);
    expect(visibleIncidents(dife, d).length).toBe(d.incidents.length);
    expect(visibleIncidents(bgmea, d).length).toBe(d.incidents.length);
    expect(visibleIncidents(researcher, d)).toHaveLength(0);
    expect(visibleIncidents(worker, d)).toHaveLength(0);
  });
  it("only reviewers can change status; associations are read-only", () => {
    expect(can("dife_officer", "incidents:review")).toBe(true);
    expect(can("bgmea_admin", "incidents:review")).toBe(false);
    expect(can("factory_hr_manager", "incidents:review")).toBe(false);
    expect(() => reviewIncident(hrA, ds().incidents[0].id, "verified")).toThrow();
    expect(() => reviewIncident(bgmea, ds().incidents[0].id, "verified")).toThrow();
    expect(reviewIncident(dife, ds().incidents[0].id, "verified")?.status).toBe("verified");
  });
});

describe("reporting and right of reply", () => {
  it("a factory report starts as 'reported', never verified, pinned to its own factory", () => {
    const r = reportIncident(hrA, { ...base, factoryId: "F-200" });
    expect(r.ok).toBe(true);
    if (r.ok) { expect(r.incident.status).toBe("reported"); expect(r.incident.factoryId).toBe("F-200"); expect(r.incident.source).toBe("factory_self_report"); }
  });
  it("a factory cannot report against another factory", () => {
    expect(() => reportIncident(hrA, { ...base, factoryId: "F-201" })).toThrow();
  });
  it("an inspector must name a factory and the record is marked as inspection", () => {
    expect(reportIncident(dife, base).ok).toBe(false);
    const r = reportIncident(dife, { ...base, factoryId: "F-205" }); expect(r.ok).toBe(true);
    if (r.ok) expect(r.incident.source).toBe("inspection");
  });
  it("workers and researchers cannot report", () => {
    expect(() => reportIncident(worker, { ...base, factoryId: "F-200" })).toThrow();
    expect(() => reportIncident(researcher, { ...base, factoryId: "F-200" })).toThrow();
  });
  it("rejects future dates and short summaries", () => {
    expect(reportIncident(hrA, { ...base, date: "2099-01-01" }).ok).toBe(false);
    expect(reportIncident(hrA, { ...base, summary: "short" }).ok).toBe(false);
  });
  it("only the affected factory (manager/owner) can reply; executives and other factories cannot", () => {
    const inc = ds().incidents.find((i) => i.factoryId === "F-200")!;
    expect(replyIncident(hrA, { id: inc.id, reply: "We have repaired the exit." }).ok).toBe(true);
    expect(ds().incidents.find((i) => i.id === inc.id)!.reply).toBe("We have repaired the exit.");
    expect(() => replyIncident(hrB, { id: inc.id, reply: "Not my factory but replying" })).toThrow();
    expect(() => replyIncident(hrExec, { id: inc.id, reply: "Executives cannot reply" })).toThrow();
  });
});

describe("map data privacy", () => {
  it("factory mode needs map:view; factory roles and workers get no map", () => {
    expect(mapModeFor(dife)).toBe("factories"); expect(mapModeFor(researcher)).toBe("aggregate");
    expect(mapModeFor(hrA)).toBeNull(); expect(mapModeFor(worker)).toBeNull(); expect(mapModeFor(null)).toBeNull();
    expect(buildMapPoints(hrA, ds(), "factories", proj)).toHaveLength(0);
    expect(buildMapPoints(researcher, ds(), "factories", proj)).toHaveLength(0);
  });
  it("factory mode returns every factory with its incidents", () => {
    const pts = buildMapPoints(dife, ds(), "factories", proj);
    expect(pts).toHaveLength(120); expect(pts.reduce((s, p) => s + p.incidents.length, 0)).toBe(ds().incidents.length);
  });
  it("aggregate mode hides factory names and suppresses groups under 5", () => {
    const pts = buildMapPoints(null, ds(), "aggregate", proj);
    expect(pts.length).toBeGreaterThan(0);
    expect(pts.every((p) => p.factories >= 5)).toBe(true);
    expect(pts.every((p) => p.members.length === 0)).toBe(true);
    expect(pts.every((p) => p.incidents.length === 0 || p.incidents.length >= 5)).toBe(true);
    expect(JSON.stringify(pts)).not.toMatch(/Ltd\./);
  });
});

describe("clustering", () => {
  const pts = [{ id: "a", x: 1, y: 1 }, { id: "b", x: 3, y: 2 }, { id: "c", x: 100, y: 100 }];
  it("merges nearby points and keeps distant ones apart", () => {
    const c = clusterPoints(pts, 20); expect(c).toHaveLength(2);
    expect(c.find((x) => x.items.length === 2)!.x).toBe(2);
  });
  it("cell 0 means no clustering; counts are preserved at every zoom", () => {
    expect(clusterPoints(pts, 0)).toHaveLength(3);
    for (const cell of [1, 5, 30, 500]) expect(clusterPoints(pts, cell).reduce((s, c) => s + c.items.length, 0)).toBe(3);
  });
});

describe("clustering: no overlapping bubbles", () => {
  it("keeps every pair of clusters at least 0.8 x cell apart on real demo data", () => {
    const pts = buildMapPoints(dife, ds(), "factories", proj).map((p) => ({ ...p, x: p.x / 4, y: p.y / 4 }));
    for (const cell of [10, 30, 60]) {
      const cl = clusterPoints(pts, cell);
      expect(cl.reduce((s, c) => s + c.items.length, 0)).toBe(pts.length);
      for (let i = 0; i < cl.length; i++) for (let j = i + 1; j < cl.length; j++) expect(Math.hypot(cl[i].x - cl[j].x, cl[i].y - cl[j].y)).toBeGreaterThanOrEqual(cell * 0.8 - 1e-6);
    }
  });
});
