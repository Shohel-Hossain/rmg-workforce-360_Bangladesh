import { notFound } from "next/navigation";
import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import Link from "next/link";
import { visibleFactories, visibleIncidents } from "@/lib/access";
import { KindChip, SeverityBadge, IncStatusBadge } from "@/components/incident-ui";
import { computeFactory } from "@/lib/stats";
import { PageHeader, Card, Stat, StatusBadge } from "@/components/ui";
export default async function FactoryProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const a = await requireSection("factories");
  const f = visibleFactories(a, ds()).find((x) => x.id === id); if (!f) notFound();
  const s = computeFactory(f.id, ds());
  const inc = visibleIncidents(a, ds()).filter((i) => i.factoryId === f.id);
  return (<>
    <PageHeader title={f.name} desc={f.nameBn} actions={<Link className="btn btn-primary" href={`/factories/${f.id}/3d`}>View in 3D</Link>} />
    <Card className="mb-4"><dl className="grid gap-2 text-sm md:grid-cols-3">
      {[["Factory ID", f.code], ["Address", f.address], ["District", f.district], ["Type", f.type], ["Products", f.products.join(", ")], ["HR contact", f.hrContact], ["Declared membership", `${f.membership} (not verified)`], ["Status", f.active ? "Active" : "Inactive"]].map(([k, v]) => (<div key={k}><dt style={{ color: "var(--muted)" }}>{k}</dt><dd className="font-medium">{v}</dd></div>))}
      <div><dt style={{ color: "var(--muted)" }}>Verification</dt><dd><StatusBadge status={f.verification} /></dd></div></dl></Card>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4"><Stat label="Workers on record" value={s.totalRegistered} /><Stat label="Currently employed" value={s.currentlyEmployed} /><Stat label="Resignations" value={s.resignations} /><Stat label="Retrenchments" value={s.retrenchments} /></div>
    <Card className="mt-4"><h2 className="font-semibold">Declared building &amp; safety profile</h2>
      <p className="text-xs" style={{ color: "var(--muted)" }}>Self-declared and <strong>not verified</strong> unless an inspection source is recorded.</p>
      <dl className="mt-2 grid gap-2 text-sm md:grid-cols-4">{[["Floors", f.safety.floors], ["Exits", f.safety.exits], ["Fire alarm", f.safety.fireAlarm ? "Declared" : "Not declared"], ["Sprinklers", f.safety.sprinklers ? "Declared" : "Not declared"], ["Last fire drill", f.safety.lastFireDrill ?? "No record"], ["Last inspection", f.safety.lastInspection ?? "No record"], ["Structural certificate", f.safety.structuralCertificate], ["Verified by inspection", f.safety.verified ? "Yes" : "No"]].map(([k, v]) => <div key={String(k)}><dt style={{ color: "var(--muted)" }}>{k}</dt><dd className="font-medium capitalize">{String(v)}</dd></div>)}</dl></Card>
    <Card className="mt-4"><h2 className="font-semibold">Incident history</h2>
      {inc.length === 0 ? <p className="mt-1 text-sm">No incident records visible to your role.</p> : <ul className="mt-2 divide-y text-sm" style={{ borderColor: "var(--border)" }}>{inc.slice(0, 8).map((i) => <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span className="flex items-center gap-3"><span className="font-mono text-xs">{i.date}</span><KindChip k={i.kind} /></span><span className="flex gap-2"><SeverityBadge s={i.severity} /><IncStatusBadge s={i.status} /></span></li>)}</ul>}
      {inc.length > 8 && <Link className="mt-2 inline-block text-sm underline" href={`/incidents?factory=${f.id}`}>See all {inc.length}</Link>}</Card>
  </>);
}
