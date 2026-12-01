import { requireSection } from "@/lib/guard";
import { REPORTS, reportAllowed } from "@/lib/reports";
import { PageHeader, Card, Notice } from "@/components/ui";
import { DISTRICTS } from "@/lib/geo";
import { ds } from "@/lib/store";
export const metadata = { title: "Reports" };
export default async function Reports() {
  const a = await requireSection("reports");
  const allowed = REPORTS.filter((r) => reportAllowed(a.role, r.id));
  const factories = a.factoryId ? ds().factories.filter((f) => f.id === a.factoryId) : ds().factories;
  return (<>
    <PageHeader title="Reports" desc="Download as CSV, Excel or PDF. Permissions are checked on the server for every download." />
    <div className="mb-4"><Notice tone="warn">Demo reports contain fictional data.</Notice></div>
    <div className="grid gap-4 md:grid-cols-2">
      {allowed.map((r) => (
        <Card key={r.id}><h2 className="font-semibold">{r.title}</h2><p className="text-sm" style={{ color: "var(--muted)" }}>{r.desc}</p>
          <form method="get" action={`/api/reports/${r.id}`} className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <input type="date" name="from" className="input" aria-label="From date" /><input type="date" name="to" className="input" aria-label="To date" />
            <select name="district" className="input" aria-label="District"><option value="">All districts</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select>
            <select name="factoryId" className="input" aria-label="Factory"><option value="">All factories</option>{factories.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select>
            <input name="designation" placeholder="Designation" className="input" aria-label="Designation" />
            <select name="status" className="input" aria-label="Employment status"><option value="">Any status</option><option value="employed">Employed</option><option value="available">Available</option></select>
            {r.id === "worker_history" && a.role !== "worker" && <input name="workerId" placeholder="WR-10021" className="input col-span-2" aria-label="Worker ID" required />}
            <div className="col-span-2 flex gap-2"><button name="format" value="csv" className="btn">CSV</button><button name="format" value="xlsx" className="btn">Excel</button><button name="format" value="pdf" className="btn">PDF</button></div>
          </form></Card>))}
    </div>
  </>);
}
