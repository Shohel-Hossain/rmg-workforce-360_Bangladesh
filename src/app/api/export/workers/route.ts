import { NextResponse } from "next/server";
import { getActor } from "@/lib/session";
import { can } from "@/lib/rbac";
import { ds, logAudit } from "@/lib/store";
import { visibleWorkers, redactWorker } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { rateLimit, clientKey } from "@/lib/ratelimit";

export async function GET(req: Request) {
  const a = await getActor();
  if (!a) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  if (!can(a.role, "workers:export")) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (!rateLimit(clientKey(req, "export"), 10)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const sp = new URL(req.url).searchParams; const q = (sp.get("q") ?? "").toLowerCase();
  const rows = visibleWorkers(a, ds()).filter((w) => (!q || w.name.toLowerCase().includes(q) || w.id.toLowerCase().includes(q)) && (!sp.get("district") || w.district === sp.get("district")) && (!sp.get("status") || w.status === sp.get("status")) && (!sp.get("verification") || w.verification === sp.get("verification")))
    .map((w) => redactWorker(a, w)).map((w) => ({ worker_id: w.id, name: w.name, designation: w.designation, department: w.department, district: w.district, status: w.status, verification: w.verification, experience_years: w.experienceYears }));
  logAudit(a, "worker.export", `${rows.length} rows`);
  return new NextResponse(toCsv(rows), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="workers-demo.csv"', "Cache-Control": "no-store" } });
}
