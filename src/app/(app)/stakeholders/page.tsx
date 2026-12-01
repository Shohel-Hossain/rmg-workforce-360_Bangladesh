import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { computeNational, suppress } from "@/lib/stats";
import { PageHeader, Card, Notice, Stat } from "@/components/ui";
import { ROLE_LABELS } from "@/lib/rbac";
import Link from "next/link";
export const metadata = { title: "Stakeholder Portals" };
const ORGS = [
  { name: "BGMEA", role: "bgmea_admin", note: "Garment manufacturers' association" },
  { name: "BKMEA", role: "bkmea_admin", note: "Knitwear manufacturers' association" },
  { name: "DIFE", role: "dife_officer", note: "Department of Inspection for Factories and Establishments" },
  { name: "Government departments", role: "government_admin", note: "Authorised government users" },
  { name: "Other approved industry organizations", role: "researcher", note: "Aggregated analytics only" },
] as const;
export default async function Stakeholders() {
  const a = await requireSection("stakeholders"); const s = computeNational(ds());
  return (<>
    <PageHeader title="Stakeholder Portals" desc="Proposed portals for industry and government organisations." />
    <div className="mb-4"><Notice tone="warn"><strong>Proposed stakeholder portals.</strong> No endorsement, partnership, approval or integration with BGMEA, BKMEA, DIFE or any government body is claimed. Official logos are not used until written permission is obtained. Names appear as neutral text.</Notice></div>
    <div className="mb-5 grid gap-3 md:grid-cols-3">{ORGS.map((o) => (<Card key={o.name}><h2 className="font-semibold">{o.name}</h2><p className="text-sm" style={{ color: "var(--muted)" }}>{o.note}</p><p className="mt-2 text-xs">Portal role: {ROLE_LABELS[o.role]}</p><span className="mt-2 inline-block rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">Proposed — not authorised</span></Card>))}</div>
    <h2 className="mb-2 font-semibold">Organisation dashboard — aggregated view for your role</h2>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4"><Stat label="Factories" value={s.totals.factories} /><Stat label="Registered workers" value={s.totals.registered} /><Stat label="Separations" value={s.totals.separations} /><Stat label="Open disputes" value={s.totals.activeDisputes} /></div>
    <Card className="mt-4"><h2 className="font-semibold">Top districts (cells under 5 hidden)</h2><p className="text-sm">{suppress(s.byDistrict).sort((x, y) => y.value - x.value).slice(0, 5).map((x) => `${x.name}: ${x.value}`).join(" · ")}</p></Card>
    <Card className="mt-4"><h2 className="font-semibold">Available tools</h2><div className="mt-2 flex flex-wrap gap-2"><Link className="btn" href="/factories">Authorised factory directory</Link><Link className="btn" href="/analytics">Aggregated analytics</Link><Link className="btn" href="/reports">Report generation</Link><Link className="btn" href="/verification">Verification requests</Link>{["super_admin", "government_admin", "auditor"].includes(a.role) && <Link className="btn" href="/audit">Audit &amp; access logs</Link>}</div>
      <p className="mt-3 text-xs" style={{ color: "var(--muted)" }}>Compliance information (e.g. inspection data) is not loaded. It requires a written data-sharing agreement and an authorised source; the interface is ready but no connection is made.</p></Card>
  </>);
}
