import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { computeNational, computeFactory, suppress } from "@/lib/stats";
import { PageHeader, Card, Notice, Stat } from "@/components/ui";
import { TrendChart, BarList } from "@/components/charts";
import { visibleFactories } from "@/lib/access";
export const metadata = { title: "National Analytics" };

export default async function Analytics() {
  const a = await requireSection("analytics");
  const d = ds();
  // Factory roles see their own factory only; everyone else sees national aggregates with small cells suppressed.
  if (a.factoryId) {
    const f = computeFactory(a.factoryId, d);
    return (<><PageHeader title="Factory analytics" desc="Scoped to your factory." /><div className="grid grid-cols-2 gap-3 md:grid-cols-4"><Stat label="Currently employed" value={f.currentlyEmployed} /><Stat label="Joinings recorded" value={f.newJoinings} /><Stat label="Resignations" value={f.resignations} /><Stat label="Retrenchments" value={f.retrenchments} /></div></>);
  }
  const s = computeNational(d);
  const divisions = suppress(s.byDivision), districts = suppress(s.byDistrict).sort((x, y) => y.value - x.value), skills = suppress(s.bySkill).sort((x, y) => y.value - x.value);
  const sepCat = suppress(s.separationsByCategory);
  const named = visibleFactories(a, d).length;
  return (
    <>
      <PageHeader title="National Analytics" desc="Aggregated, anonymised statistics. Groups smaller than 5 are hidden to protect privacy." />
      <div className="mb-4"><Notice tone="warn"><strong>DEMO DATA</strong> — fictional records. Not actual Bangladesh industry statistics.</Notice></div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Re-employment rate" value={`${(s.reemploymentRate * 100).toFixed(1)}%`} hint="Separated workers later re-employed" />
        <Stat label="Multi-factory workers" value={s.mobility.multiFactoryWorkers} hint={`of ${s.mobility.totalWithHistory} with history`} />
        <Stat label="Training need: safety" value={s.trainingNeeds["No recorded Basic Safety training"] ?? 0} hint="Workers without recorded Basic Safety" />
        <Stat label="Factories in scope" value={named} />
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Card><h2 className="mb-2 font-semibold">Employment trends</h2><TrendChart label="Joinings and separations" data={s.monthly} keys={[{ key: "joinings", name: "Joinings" }, { key: "separations", name: "Separations" }]} /></Card>
        <Card><h2 className="mb-2 font-semibold">Re-employment trend</h2><TrendChart label="Re-employment per month" data={s.monthly} keys={[{ key: "reemployment", name: "Re-employment" }]} /></Card>
        <Card><h2 className="mb-2 font-semibold">Division-wise distribution</h2><BarList label="By division" data={divisions} /></Card>
        <Card><h2 className="mb-2 font-semibold">District-wise distribution</h2><BarList label="By district" data={districts.slice(0, 12)} /></Card>
        <Card><h2 className="mb-2 font-semibold">Skills availability</h2><BarList label="Skills" data={skills} /></Card>
        <Card><h2 className="mb-2 font-semibold">Separations by type</h2><BarList label="Separations by type" data={sepCat.map((x) => ({ name: x.name.replace(/_/g, " "), value: x.value }))} /></Card>
        <Card className="lg:col-span-2"><h2 className="mb-2 font-semibold">Factory-wise workforce (current employment)</h2><BarList label="By factory" data={suppress(s.byFactory).sort((x, y) => y.value - x.value)} /></Card>
      </div>
      <p className="mt-3 text-xs" style={{ color: "var(--muted)" }}>Map view is not included: it requires an authoritative boundary dataset. District and division distributions are shown as charts instead.</p>
    </>
  );
}
