import type { Actor } from "./access";
import type { DemoDataset } from "./demo-data";
import type { Incident, IncidentKind, IncidentStatus, Severity } from "./types";
import { can } from "./rbac";

/** What other factories may see about a report: type, severity, status, place and whether the factory replied. No free text, no injury counts, no worker detail. */
export interface FeedItem {
  id: string; factory: string; district: string; kind: IncidentKind; severity: Severity; status: IncidentStatus;
  date: string; at: string; replied: boolean; own: boolean;
}
const sortKey = (i: Incident) => i.reportedAt ?? `${i.date}T00:00:00.000Z`;

/**
 * Live safety feed for signed-in factory roles and reviewers.
 * Rule: a report that nobody has reviewed and the factory did not file itself (an anonymous worker report or an inspection draft)
 * is NOT shown to other factories. Everything shown carries its status; a report is never presented as a finding before it is verified.
 */
export function buildFeed(a: Actor, d: DemoDataset, limit = 15): FeedItem[] {
  const any = can(a.role, "incidents:read:any");
  if (!any && !(can(a.role, "incidents:read:factory") && a.factoryId)) return [];
  return d.incidents
    .filter((i) => any || i.factoryId === a.factoryId || i.source === "factory_self_report" || i.status !== "reported")
    .sort((x, y) => sortKey(y).localeCompare(sortKey(x)))
    .slice(0, limit)
    .map((i) => { const f = d.factories.find((x) => x.id === i.factoryId); return { id: i.id, factory: f?.name ?? i.factoryId, district: f?.district ?? "", kind: i.kind, severity: i.severity, status: i.status, date: i.date, at: sortKey(i), replied: !!i.reply, own: i.factoryId === a.factoryId }; });
}

/** Public, aggregate-only pulse for the landing page. No factory, no place, no text. */
export function publicPulse(d: DemoDataset) {
  const by = (s: IncidentStatus) => d.incidents.filter((i) => i.status === s).length;
  return { total: d.incidents.length, verified: by("verified"), underReview: by("under_review"), reported: by("reported"), open: d.incidents.filter((i) => i.status !== "closed").length };
}
