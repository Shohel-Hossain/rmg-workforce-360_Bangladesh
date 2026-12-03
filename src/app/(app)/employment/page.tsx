import Link from "next/link";
import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { visibleEvents } from "@/lib/access";
import { can } from "@/lib/rbac";
import { PageHeader, Card, StatusBadge, humanize, Th } from "@/components/ui";
import { EventForm } from "@/components/forms";
export const metadata = { title: "Employment Lifecycle" };
export default async function Employment() {
  const a = await requireSection("employment");
  const d = ds(); const evs = visibleEvents(a, d).sort((x, y) => y.date.localeCompare(x.date)).slice(0, 60);
  const fname = (id: string) => d.factories.find((f) => f.id === id)?.name ?? id;
  return (<>
    <PageHeader title="Employment History & Lifecycle" desc="Most recent 60 events in your scope." />
    {can(a.role, "employment:write:factory") && <div className="mb-5"><h2 className="mb-2 font-semibold">Record an employment event</h2><EventForm /></div>}
    <Card className="overflow-x-auto p-0"><table className="tbl"><thead><tr><Th>Event</Th><Th>Worker</Th><Th>Factory</Th><Th>Type</Th><Th>Date</Th><Th>Worker notified</Th><Th>Status</Th></tr></thead><tbody>
      {evs.map((e) => (<tr key={e.id}><td className="font-mono text-xs">{e.id}</td><td><Link className="text-brand-700 underline" href={`/workers/${e.workerId}`}>{e.workerId}</Link></td><td>{fname(e.factoryId)}</td><td>{humanize(e.type)}</td><td>{e.date}</td><td>{e.notified ? "Yes (in-app)" : "No"}</td><td><StatusBadge status={e.verification} /></td></tr>))}</tbody></table></Card>
  </>);
}
