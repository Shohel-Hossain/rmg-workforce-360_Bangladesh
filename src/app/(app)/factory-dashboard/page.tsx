import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { computeFactory } from "@/lib/stats";
import { PageHeader, Stat, Notice, Card } from "@/components/ui";
import { notFound } from "next/navigation";
import Link from "next/link";
export const metadata = { title: "Factory Dashboard" };
export default async function FactoryDashboard() {
  const a = await requireSection("factory-dashboard");
  if (!a.factoryId) notFound();
  const s = computeFactory(a.factoryId, ds());
  return (<>
    <PageHeader title={`Factory Dashboard — ${s.factory?.name}`} desc="You can see and manage only your own factory's authorised records." />
    <div className="mb-4"><Notice tone="warn"><strong>DEMO DATA</strong> — fictional factory.</Notice></div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Stat label="Registered workers (on record)" value={s.totalRegistered} /><Stat label="Currently employed" value={s.currentlyEmployed} /><Stat label="New joinings" value={s.newJoinings} /><Stat label="Resignations" value={s.resignations} />
      <Stat label="Retrenchments" value={s.retrenchments} /><Stat label="Terminations" value={s.terminations} /><Stat label="Vacancies (declared)" value={s.vacancies} /><Stat label="Pending verification requests" value={s.pendingVerification} />
    </div>
    <Card className="mt-4 flex flex-wrap gap-2"><Link className="btn" href="/employment">Record employment event</Link><Link className="btn" href="/incidents">Safety &amp; incidents</Link><Link className="btn" href={`/factories/${a.factoryId}/3d`}>3D building view</Link><Link className="btn" href="/separations">Separations</Link><Link className="btn" href="/verification">Verification requests</Link></Card>
  </>);
}
