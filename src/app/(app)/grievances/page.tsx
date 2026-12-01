import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { visibleGrievances } from "@/lib/access";
import { can } from "@/lib/rbac";
import { PageHeader, Card, Pill, humanize, Empty } from "@/components/ui";
import { GrievanceForm } from "@/components/forms";
import { appealAction, grievanceStatusAction } from "../../actions";
export const metadata = { title: "Grievances" };
const STATUSES = ["submitted", "under_review", "info_required", "resolved", "rejected", "appealed"];
export default async function Grievances() {
  const a = await requireSection("grievances");
  const gs = visibleGrievances(a, ds()); const review = can(a.role, "grievance:review");
  return (<>
    <PageHeader title="Grievances & Disputes" desc={review ? "Review queue. Complainant details are visible only to authorised reviewers." : "Submit and track your grievances."} />
    {a.role === "worker" && <div className="mb-5 max-w-2xl"><h2 className="mb-2 font-semibold">New grievance</h2><GrievanceForm /></div>}
    <div className="space-y-3">
      {gs.length === 0 && <Card><Empty title="No grievances" /></Card>}
      {gs.slice(0, 50).map((g) => (
        <Card key={g.id}>
          <div className="flex flex-wrap items-center justify-between gap-2"><div><span className="font-mono font-semibold">{g.id}</span> · {humanize(g.category)} · {g.createdAt}</div><Pill>{humanize(g.status)}</Pill></div>
          <p className="mt-1 text-sm">{g.description}</p>
          {review && <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>Worker: {g.workerId} · Reviewer: {g.reviewer ?? "unassigned"}</p>}
          {g.resolution && <p className="mt-1 text-sm"><strong>Resolution:</strong> {g.resolution}</p>}
          <details className="mt-2 text-xs"><summary className="cursor-pointer">Audit trail ({g.history.length})</summary><ul className="mt-1">{g.history.map((h, i) => <li key={i}>{h.at.slice(0, 10)} · {h.actor} · {humanize(h.status)} — {h.note}</li>)}</ul></details>
          {review && (<form action={grievanceStatusAction} className="mt-2 flex flex-wrap gap-2"><input type="hidden" name="id" value={g.id} /><select name="status" defaultValue={g.status} className="input w-auto" aria-label="Status">{STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</select><input name="note" placeholder="Note" className="input w-auto flex-1" aria-label="Note" /><button className="btn btn-primary">Update</button></form>)}
          {a.role === "worker" && ["resolved", "rejected"].includes(g.status) && (<form action={appealAction} className="mt-2"><input type="hidden" name="id" value={g.id} /><button className="btn">Appeal this decision</button></form>)}
        </Card>))}
    </div>
  </>);
}
