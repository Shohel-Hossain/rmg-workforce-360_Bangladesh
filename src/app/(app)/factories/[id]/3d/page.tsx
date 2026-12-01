import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { visibleFactories, visibleIncidents } from "@/lib/access";
import { PageHeader, Notice } from "@/components/ui";
import { Viewer3D } from "@/components/factory-3d-loader";
export const metadata = { title: "3D factory view" };
export default async function Factory3DPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const a = await requireSection("factories");
  const f = visibleFactories(a, ds()).find((x) => x.id === id); if (!f) notFound();
  const incidents = visibleIncidents(a, ds()).filter((i) => i.factoryId === f.id && i.status !== "closed").map((i) => ({ id: i.id, floor: i.floor, kind: i.kind, severity: i.severity, status: i.status }));
  return (<>
    <PageHeader title={`3D view — ${f.name}`} desc={`${f.district} · built from declared floors and exits`} actions={<Link className="btn" href={`/factories/${f.id}`}>Factory profile</Link>} />
    <div className="mb-4"><Notice tone="warn"><strong>DEMO DATA</strong> — fictional factory. The model is an illustration generated from self-declared figures (unverified). It must not be used for safety, evacuation or engineering decisions.</Notice></div>
    <Viewer3D model={{ name: f.name, floors: f.safety.floors, exits: f.safety.exits, sprinklers: f.safety.sprinklers, fireAlarm: f.safety.fireAlarm, workers: f.declaredWorkers, incidents }} />
  </>);
}
