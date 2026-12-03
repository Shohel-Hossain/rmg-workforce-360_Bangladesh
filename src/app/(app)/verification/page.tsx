import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { can } from "@/lib/rbac";
import { PageHeader, Card, StatusBadge, Notice, Pill, Th } from "@/components/ui";
import { VerificationRequestForm } from "@/components/forms";
import { decideChangeAction, verifyWorkerAction } from "../../actions";
export const metadata = { title: "Verification Center" };
export default async function Verification() {
  const a = await requireSection("verification"); const d = ds();
  const fname = (id: string) => d.factories.find((f) => f.id === id)?.name ?? id;
  const reqs = d.verifications.filter((v) => can(a.role, "workers:read:any") || v.factoryId === a.factoryId || !a.factoryId);
  const pendingWorkers = can(a.role, "workers:verify") ? d.workers.filter((w) => w.verification === "pending").slice(0, 15) : [];
  const changes = can(a.role, "changes:approve") ? d.changes.filter((c) => c.status === "pending") : [];
  return (<>
    <PageHeader title="Verification Center" desc="Employment-history verification, profile verification and data-correction approvals." />
    <div className="mb-4"><Notice>History is released to a requesting factory only after the worker consents. With consent, the requesting factory sees the neutral separation category and the previous factory&apos;s comment next to the worker&apos;s own reply. A disputed comment is hidden until reviewed. There is no blacklist or score.</Notice></div>
    {can(a.role, "verification:request") && <div className="mb-5"><VerificationRequestForm /></div>}
    <h2 className="mb-2 font-semibold">Employment verification requests</h2>
    <Card className="mb-5 overflow-x-auto p-0"><table className="tbl"><thead><tr><Th>Request</Th><Th>Worker</Th><Th>Requesting factory</Th><Th>Date</Th><Th>Worker consent</Th><Th>Status</Th></tr></thead><tbody>
      {reqs.map((v) => <tr key={v.id}><td>{v.id}</td><td>{v.workerId}</td><td>{fname(v.factoryId)}</td><td>{v.at}</td><td>{v.consent ? "Given" : "Not given"}</td><td><Pill>{v.status}</Pill></td></tr>)}</tbody></table>{reqs.length === 0 && <p className="p-4 text-sm">No requests.</p>}</Card>
    {pendingWorkers.length > 0 && (<><h2 className="mb-2 font-semibold">Profiles awaiting verification</h2><Card className="mb-5 overflow-x-auto p-0"><table className="tbl"><tbody>{pendingWorkers.map((w) => <tr key={w.id}><td>{w.id}</td><td>{w.name}</td><td><StatusBadge status={w.verification} /></td><td className="text-right"><form action={verifyWorkerAction}><input type="hidden" name="id" value={w.id} /><button className="btn">Verify</button></form></td></tr>)}</tbody></table></Card></>)}
    {can(a.role, "changes:approve") && (<><h2 className="mb-2 font-semibold">Profile correction requests</h2><Card className="overflow-x-auto p-0">{changes.length === 0 ? <p className="p-4 text-sm">No pending corrections.</p> : <table className="tbl"><tbody>{changes.map((c) => <tr key={c.id}><td>{c.id}</td><td>{c.workerId}</td><td>{c.field}: {c.newValue}</td><td className="text-right"><form action={decideChangeAction} className="inline-flex gap-2"><input type="hidden" name="id" value={c.id} /><button name="approve" value="1" className="btn btn-primary">Approve</button><button name="approve" value="0" className="btn">Reject</button></form></td></tr>)}</tbody></table>}</Card></>)}
  </>);
}
