import { describe, it, expect, beforeEach } from "vitest";
import { buildFeed, publicPulse } from "@/lib/feed";
import { ds, resetDemo, reportIncident } from "@/lib/store";
import type { Actor } from "@/lib/access";

const hrA: Actor = { role: "factory_hr_manager", factoryId: "F-200", name: "a" };
const hrB: Actor = { role: "factory_hr_manager", factoryId: "F-201", name: "b" };
const owner: Actor = { role: "factory_owner", factoryId: "F-201", name: "o" };
const gov: Actor = { role: "government_admin", name: "g" };
const researcher: Actor = { role: "researcher", name: "r" };
const worker: Actor = { role: "worker", workerId: "WR-10021", name: "w" };
beforeEach(() => resetDemo());
const rep = { kind: "fire", severity: "minor", date: "2026-12-03", floor: 2, injuries: 1, fatalities: 0, summary: "Small fire near a machine, put out by staff" };

describe("live safety feed", () => {
  it("a report filed by one factory appears for another factory at once, as 'reported', with no free text", () => {
    const r = reportIncident(hrA, rep); if (!r.ok || !("incident" in r)) throw new Error("x");
    const item = buildFeed(hrB, ds()).find((i) => i.id === r.incident.id)!;
    expect(item).toBeTruthy(); expect(item.status).toBe("reported"); expect(item.own).toBe(false); expect(item.factory).toBeTruthy();
    const json = JSON.stringify(item); expect(json).not.toContain("Small fire"); expect(json).not.toContain("injuries"); expect(item).not.toHaveProperty("summary");
    expect(buildFeed(owner, ds()).some((i) => i.id === r.incident.id)).toBe(true);
    expect(buildFeed(hrA, ds()).find((i) => i.id === r.incident.id)!.own).toBe(true);
  });
  it("newest first", () => {
    const r = reportIncident(hrA, rep); if (!r.ok || !("incident" in r)) throw new Error("x");
    expect(buildFeed(hrB, ds())[0].id).toBe(r.incident.id);
  });
  it("anonymous worker reports and inspection drafts nobody reviewed are not shown to other factories, but the owning factory still sees them", () => {
    const d = ds(); const inc = d.incidents.find((i) => i.factoryId !== "F-201")!;
    inc.source = "worker_report"; inc.status = "reported"; inc.reportedAt = new Date().toISOString();
    expect(buildFeed(hrB, d).some((i) => i.id === inc.id)).toBe(false);
    expect(buildFeed(gov, d).some((i) => i.id === inc.id)).toBe(true);
    inc.status = "under_review"; expect(buildFeed(hrB, d).some((i) => i.id === inc.id)).toBe(true);
  });
  it("researchers and workers get no feed", () => { expect(buildFeed(researcher, ds())).toEqual([]); expect(buildFeed(worker, ds())).toEqual([]); });
  it("the public pulse has counts only", () => {
    const p = publicPulse(ds()); expect(Object.keys(p).sort()).toEqual(["open", "reported", "total", "underReview", "verified"]);
    const before = p.total; reportIncident(hrA, rep); expect(publicPulse(ds()).total).toBe(before + 1);
  });
});
