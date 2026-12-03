import Link from "next/link";
import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { visibleEvents } from "@/lib/access";
import { can } from "@/lib/rbac";
import { PageHeader, Card, StatusBadge, Notice, humanize, Th } from "@/components/ui";
import { EventForm } from "@/components/forms";
import { computeNational } from "@/lib/stats";
export const metadata = { title: "Separation Management" };
export default async function Separations() {
  const a = await requireSection("separations");
  const d = ds(); const seps = visibleEvents(a, d).filter((e) => e.separationCategory).sort((x, y) => y.date.localeCompare(x.date));
  const by: Record<string, number> = {}; seps.forEach((e) => (by[e.separationCategory!] = (by[e.separationCategory!] ?? 0) + 1));
  void computeNational;
  return (<>
    <PageHeader title="Separation Management" desc="Voluntary resignation, retrenchment, termination, contract expiration, factory closure, mutual separation, other." />
    <div className="mb-4"><Notice>Separations are recorded neutrally. There is no blacklist, misconduct flag or employability score. Workers are notified and may acknowledge or dispute each record. Disputed records are never shown as verified fact.</Notice></div>
    <div className="mb-4 flex flex-wrap gap-2">{Object.entries(by).map(([k, v]) => <span key={k} className="card px-3 py-1 text-sm">{humanize(k)}: <strong>{v}</strong></span>)}</div>
    {can(a.role, "separation:write:factory") && <div className="mb-5"><h2 className="mb-2 font-semibold">Record a separation</h2><EventForm separationOnly /></div>}
    <Card className="overflow-x-auto p-0"><table className="tbl"><thead><tr><Th>Worker</Th><Th>Category</Th><Th>Date</Th><Th>Factory comment</Th><Th>Worker reply</Th><Th>Dispute</Th><Th>Status</Th></tr></thead><tbody>
      {seps.slice(0, 80).map((e) => (<tr key={e.id}><td><Link className="text-brand-700 underline" href={`/workers/${e.workerId}`}>{e.workerId}</Link></td><td>{humanize(e.separationCategory!)}</td><td>{e.date}</td><td className="max-w-[16rem] text-xs">{e.factoryComment ?? "—"}</td><td className="text-xs">{e.workerReply ? "Yes" : "—"}</td><td>{e.verification === "disputed" ? "Open" : "None"}</td><td><StatusBadge status={e.verification} /></td></tr>))}</tbody></table>{seps.length === 0 && <p className="p-4 text-sm">No separations in your scope.</p>}</Card>
  </>);
}
