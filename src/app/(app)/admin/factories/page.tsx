import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { can } from "@/lib/rbac";
import { PageHeader, Card, StatusBadge, Notice, Th } from "@/components/ui";
import { AddFactoryForm, ImportForm } from "@/components/admin-forms";
import { factoryActiveAction, factoryApproveAction } from "@/app/actions";
export const metadata = { title: "Factories & Import" };
export default async function AdminFactories() {
  const a = await requireSection("admin-factories");
  const d = ds(); const canManage = can(a.role, "factories:manage"); const canApprove = can(a.role, "factories:approve");
  const rows = [...d.factories].sort((x, y) => (x.verification === "pending" ? -1 : 0) - (y.verification === "pending" ? -1 : 0) || y.id.localeCompare(x.id, undefined, { numeric: true })).slice(0, 40);
  return (<>
    <PageHeader title="Factories & Import" desc={`${d.factories.length} factories · ${d.workers.length} workers in the demo registry.`} />
    <div className="mb-4"><Notice tone="warn">Demo data only. In production, new factories need documentary proof and approval before they appear on the map or can record employment.{!canManage && " Your role can approve factories but not add them."}</Notice></div>
    <h2 className="mb-2 font-semibold">Add a factory</h2>
    <div className="mb-6"><AddFactoryForm canManage={canManage} /></div>
    <div className="mb-6 grid gap-4 lg:grid-cols-2">
      <Card><h2 className="mb-2 font-semibold">Import factories (CSV)</h2>{canManage ? <ImportForm kind="factories" /> : <p className="text-sm">Only a Super Administrator can import factories.</p>}</Card>
      <Card><h2 className="mb-2 font-semibold">Import workers (CSV)</h2>{can(a.role, "workers:create") ? <ImportForm kind="workers" /> : <p className="text-sm">Your role cannot register workers.</p>}</Card>
    </div>
    <h2 className="mb-2 font-semibold">Newest and pending factories</h2>
    <Card className="overflow-x-auto p-0"><table className="tbl"><thead><tr><Th>ID</Th><Th>Factory</Th><Th>District</Th><Th>Declared workers</Th><Th>Approval</Th><Th>Active</Th><th></th></tr></thead><tbody>
      {rows.map((f) => (<tr key={f.id}><td>{f.id}</td><td>{f.name}</td><td>{f.district}</td><td>{f.declaredWorkers.toLocaleString()}</td><td><StatusBadge status={f.verification} /></td><td>{f.active ? "Yes" : "No"}</td>
        <td className="text-right"><span className="inline-flex gap-2">
          {canApprove && f.verification !== "verified" && <form action={factoryApproveAction}><input type="hidden" name="id" value={f.id} /><button className="btn text-xs">Approve</button></form>}
          {canManage && <form action={factoryActiveAction}><input type="hidden" name="id" value={f.id} /><input type="hidden" name="active" value={f.active ? "0" : "1"} /><button className="btn text-xs">{f.active ? "Deactivate" : "Activate"}</button></form>}
        </span></td></tr>))}</tbody></table></Card>
  </>);
}
