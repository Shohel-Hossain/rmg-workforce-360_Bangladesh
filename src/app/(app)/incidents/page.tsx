import Link from "next/link";
import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { visibleIncidents } from "@/lib/access";
import { can } from "@/lib/rbac";
import { PageHeader, Card, Stat, Notice, Empty, humanize } from "@/components/ui";
import { LiveIncidentFeed } from "@/components/live-feed";
import { IncidentForm } from "@/components/forms";
import { KindChip, SeverityBadge, IncStatusBadge, KIND_LABEL, SOURCE_LABEL } from "@/components/incident-ui";
import { replyIncidentAction, reviewIncidentAction } from "../../actions";
export const metadata = { title: "Safety & Incidents" };
const PAGE = 20;

export default async function Incidents({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const a = await requireSection("incidents"); const sp = await searchParams; const d = ds();
  let rows = visibleIncidents(a, d);
  if (sp.kind) rows = rows.filter((i) => i.kind === sp.kind);
  if (sp.severity) rows = rows.filter((i) => i.severity === sp.severity);
  if (sp.status) rows = rows.filter((i) => i.status === sp.status);
  if (sp.factory) rows = rows.filter((i) => i.factoryId === sp.factory);
  const page = Math.max(1, Number(sp.page ?? 1) || 1); const total = rows.length; const slice = rows.slice((page - 1) * PAGE, page * PAGE);
  const fname = (id: string) => d.factories.find((f) => f.id === id)?.name ?? id;
  const review = can(a.role, "incidents:review"), reply = can(a.role, "incidents:reply"), report = can(a.role, "incidents:report");
  const open = rows.filter((i) => i.status !== "closed").length;
  const qs = (p: number) => new URLSearchParams({ ...Object.fromEntries(Object.entries(sp).filter(([, v]) => v) as [string, string][]), page: String(p) }).toString();
  return (<>
    <PageHeader title="Safety & incidents" desc="Fires, electrical and machinery incidents, structural and chemical concerns, unsafe conditions and compliance reports." />
    <div className="mb-4"><Notice tone="warn"><strong>DEMO DATA</strong> — fictional records. In a live system every entry carries its source and status. A report is <strong>not a finding</strong> until it is Verified or Closed, and the factory can always add its response. There is no safety score or public ranking.</Notice></div>
    <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
      <Stat label="Records in your scope" value={total} /><Stat label="Not yet closed" value={open} />
      <Stat label="Serious or critical" value={rows.filter((i) => i.severity === "serious" || i.severity === "critical").length} /><Stat label="Verified" value={rows.filter((i) => i.status === "verified").length} />
    </div>
    <div className="mb-5"><LiveIncidentFeed /></div>
    {report && <details className="mb-5"><summary className="btn btn-primary inline-flex cursor-pointer">Report an incident or hazard</summary><div className="mt-3"><IncidentForm factories={a.factoryId ? undefined : d.factories.map((f) => ({ id: f.id, name: f.name }))} /></div></details>}
    <form className="card mb-4 grid gap-2 p-3 md:grid-cols-5">
      <select name="kind" defaultValue={sp.kind ?? ""} className="input" aria-label="Type"><option value="">All types</option>{Object.entries(KIND_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <select name="severity" defaultValue={sp.severity ?? ""} className="input" aria-label="Severity"><option value="">Any severity</option><option value="near_miss">Near miss</option><option value="minor">Minor</option><option value="serious">Serious</option><option value="critical">Critical</option></select>
      <select name="status" defaultValue={sp.status ?? ""} className="input" aria-label="Status"><option value="">Any status</option>{["reported", "under_review", "verified", "closed", "disputed"].map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</select>
      <input name="factory" defaultValue={sp.factory} placeholder="Factory ID e.g. F-200" className="input" aria-label="Factory ID" />
      <button className="btn btn-primary justify-center">Filter</button>
    </form>
    <div className="space-y-3">
      {slice.length === 0 && <Card><Empty title="No records match" desc="Change the filters, or you may not have access to incidents for other factories." /></Card>}
      {slice.map((i) => (
        <Card key={i.id}>
          <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex flex-wrap items-center gap-3"><span className="font-mono text-sm font-semibold">{i.id}</span><KindChip k={i.kind} /></div><div className="flex gap-2"><SeverityBadge s={i.severity} /><IncStatusBadge s={i.status} /></div></div>
          <p className="mt-2 text-sm">{i.summary}</p>
          <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}><Link className="underline" href={`/factories/${i.factoryId}`}>{fname(i.factoryId)}</Link> · floor {i.floor} · {i.date} · {SOURCE_LABEL[i.source]} · injuries {i.injuries} · fatalities {i.fatalities}{i.cause ? ` · ${i.cause}` : ""}</p>
          {i.remediation.length > 0 && <ul className="mt-2 text-xs">{i.remediation.map((r, n) => <li key={n}>{r.done ? "✓" : "○"} {r.item} <span style={{ color: "var(--muted)" }}>(due {r.due})</span></li>)}</ul>}
          <div className="mt-2 rounded-lg border border-dashed p-2 text-sm" style={{ borderColor: "var(--border-strong)" }}>
            <div className="text-xs font-semibold">Factory response</div>
            {i.reply ? <p>{i.reply}</p> : <p style={{ color: "var(--muted)" }}>No response added yet.</p>}
            {reply && a.factoryId === i.factoryId && (<form action={replyIncidentAction} className="mt-2 flex gap-2"><input type="hidden" name="id" value={i.id} /><input name="reply" required minLength={5} maxLength={1000} placeholder="Add or update your response" className="input" aria-label={`Response to ${i.id}`} /><button className="btn">Save response</button></form>)}
          </div>
          {review && (<form action={reviewIncidentAction} className="mt-2 flex flex-wrap gap-2"><input type="hidden" name="id" value={i.id} /><select name="status" defaultValue={i.status} className="input w-auto" aria-label={`Status of ${i.id}`}>{["reported", "under_review", "verified", "closed", "disputed"].map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</select><button className="btn btn-primary">Update status</button></form>)}
        </Card>))}
    </div>
    <div className="mt-3 flex items-center justify-between text-sm"><span>Page {page} of {Math.max(1, Math.ceil(total / PAGE))}</span><span className="flex gap-2">{page > 1 && <Link className="btn" href={`/incidents?${qs(page - 1)}`}>Previous</Link>}{page * PAGE < total && <Link className="btn" href={`/incidents?${qs(page + 1)}`}>Next</Link>}</span></div>
  </>);
}
