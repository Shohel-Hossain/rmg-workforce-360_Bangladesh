import { redirect } from "next/navigation";
import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { computeNational } from "@/lib/stats";
import { PageHeader, Stat, Card, Notice } from "@/components/ui";
import { TrendChart, BarList } from "@/components/charts";
import { suppress } from "@/lib/stats";
import { can } from "@/lib/rbac";
export const metadata = { title: "National Dashboard" };

export default async function Dashboard() {
  const a = await requireSection("dashboard");
  if (a.factoryId) redirect("/factory-dashboard");
  const s = computeNational(ds()); const T = s.totals;
  return (
    <>
      <PageHeader title="National Dashboard" desc="All figures are calculated from the records in the database. In this demo they are fictional." />
      <div className="mb-4"><Notice tone="warn"><strong>DEMO DATA</strong> — these numbers do not describe the real Bangladesh RMG workforce.</Notice></div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Registered workers" value={T.registered} /><Stat label="Currently employed" value={T.employed} /><Stat label="Available for employment" value={T.available} /><Stat label="Registered factories" value={T.factories} />
        <Stat label="New joinings" value={T.newJoinings} /><Stat label="Total separations" value={T.separations} /><Stat label="Retrenchment records" value={T.retrenchments} /><Stat label="Resignation records" value={T.resignations} />
        <Stat label="Factory closures" value={T.closures} /><Stat label="Pending verification" value={T.pendingVerification} /><Stat label="Active disputes" value={T.activeDisputes} hint="Disputed records + open grievances" />
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Card><h2 className="mb-2 font-semibold">Joinings vs separations by month</h2><TrendChart label="Monthly joinings and separations" data={s.monthly} keys={[{ key: "joinings", name: "Joinings" }, { key: "separations", name: "Separations" }]} /></Card>
        <Card><h2 className="mb-2 font-semibold">Monthly worker registrations</h2><TrendChart label="Monthly registrations" data={s.monthly} keys={[{ key: "registrations", name: "Registrations" }]} /></Card>
        <Card><h2 className="mb-2 font-semibold">Workers by department</h2><BarList label="Workers by department" data={suppress(s.byDepartment)} /></Card>
        <Card><h2 className="mb-2 font-semibold">Workers by district (top 10)</h2><BarList label="Workers by district" data={suppress(s.byDistrict).sort((x, y) => y.value - x.value).slice(0, 10)} /></Card>
      </div>
      {can(a.role, "audit:read") && <p className="mt-4 text-xs" style={{ color: "var(--muted)" }}>Access to this dashboard is recorded in the audit log.</p>}
    </>
  );
}
