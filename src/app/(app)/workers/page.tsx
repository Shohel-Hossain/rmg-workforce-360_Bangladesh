import Link from "next/link";
import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { visibleWorkers, redactWorker, seesFullProfile } from "@/lib/access";
import { getLang } from "@/lib/i18n";
import { tx } from "@/lib/i18n-ui";
import { completeness } from "@/lib/completeness";
import { WorkerPhoto } from "@/components/worker-photo";
import { PageHeader, Card, StatusBadge, Empty } from "@/components/ui";
import { can } from "@/lib/rbac";
import { DISTRICTS } from "@/lib/geo";
export const metadata = { title: "Worker Registry" };
const PAGE = 25;

export default async function Workers({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const a = await requireSection("workers");
  const L = await getLang();
  const sp = await searchParams; const q = (sp.q ?? "").trim().toLowerCase();
  const page = Math.max(1, Number(sp.page ?? 1) || 1);
  let rows = visibleWorkers(a, ds());
  if (q) rows = rows.filter((w) => w.name.toLowerCase().includes(q) || w.id.toLowerCase().includes(q) || w.nameBn.includes(q));
  if (sp.district) rows = rows.filter((w) => w.district === sp.district);
  if (sp.status) rows = rows.filter((w) => w.status === sp.status);
  if (sp.verification) rows = rows.filter((w) => w.verification === sp.verification);
  if (sp.department) rows = rows.filter((w) => w.department === sp.department);
  const total = rows.length; const slice = rows.slice((page - 1) * PAGE, page * PAGE);
  const qs = (p: number) => new URLSearchParams({ ...Object.fromEntries(Object.entries(sp).filter(([, v]) => v) as [string, string][]), page: String(p) }).toString();
  const exportQs = new URLSearchParams(Object.fromEntries(Object.entries(sp).filter(([k, v]) => v && k !== "page") as [string, string][])).toString();
  return (
    <>
      <PageHeader title={tx(L, "Worker Registry")} desc={`${total} record(s) you are authorised to see.`}
        actions={<>{can(a.role, "workers:export") && <a className="btn" href={`/api/export/workers?${exportQs}`}>Export CSV</a>}{can(a.role, "workers:create") && <Link className="btn btn-primary" href="/workers/new">Register worker</Link>}</>} />
      <form className="card mb-4 grid gap-2 p-3 md:grid-cols-5">
        <input name="q" defaultValue={sp.q} placeholder="Name or Worker ID" className="input" aria-label="Search" />
        <select name="district" defaultValue={sp.district ?? ""} className="input" aria-label="District"><option value="">All districts</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select>
        <select name="status" defaultValue={sp.status ?? ""} className="input" aria-label="Employment status"><option value="">Any status</option><option value="employed">Employed</option><option value="available">Available</option><option value="inactive">Inactive</option></select>
        <select name="verification" defaultValue={sp.verification ?? ""} className="input" aria-label="Verification"><option value="">Any verification</option><option>verified</option><option>pending</option><option>unverified</option><option>disputed</option></select>
        <button className="btn btn-primary justify-center">Filter</button>
      </form>
      <Card className="overflow-x-auto p-0">
        {slice.length === 0 ? <Empty title="No workers found" desc="Try changing the filters. You only see workers you are authorised to access." /> : (
          <table className="tbl"><thead><tr><th>{tx(L, "Worker ID")}</th><th>{tx(L, "Name")}</th><th>{tx(L, "Designation")}</th><th>{tx(L, "District")}</th><th>{tx(L, "Status")}</th><th>{tx(L, "Verification")}</th><th>{tx(L, "Profile")}</th></tr></thead>
            <tbody>{slice.map((w0) => { const w = redactWorker(a, w0); return (<tr key={w.id}><td><Link className="font-semibold text-brand-700 underline" href={`/workers/${w.id}`}>{w.id}</Link></td><td><span className="flex items-center gap-2"><WorkerPhoto id={w.id} gender={w0.gender} size={30} />{w.name}</span></td><td>{w.designation}</td><td>{w.district}</td><td className="capitalize">{w.status}</td><td><StatusBadge status={w.verification} /></td><td className="text-xs">{seesFullProfile(a, w0) ? (() => { const c = completeness(w0); return <span title={c.missing.length ? `Missing: ${c.missing.join(", ")}` : "Complete"} className={c.pct === 100 ? "font-semibold text-emerald-700" : "font-semibold text-amber-800"}>{c.pct}%</span>; })() : "—"}</td></tr>); })}</tbody></table>)}
      </Card>
      <div className="mt-3 flex items-center justify-between text-sm"><span>Page {page} of {Math.max(1, Math.ceil(total / PAGE))}</span>
        <span className="flex gap-2">{page > 1 && <Link className="btn" href={`/workers?${qs(page - 1)}`}>Previous</Link>}{page * PAGE < total && <Link className="btn" href={`/workers?${qs(page + 1)}`}>Next</Link>}</span></div>
    </>
  );
}
