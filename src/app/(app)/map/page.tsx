import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { PageHeader, Notice, Card, Th } from "@/components/ui";
import { ClusterMap } from "@/components/cluster-map";
import { OUTLINE, DISTRICT_LABELS, project } from "@/lib/mapgeo";
import { buildMapPoints, mapModeFor } from "@/lib/mapdata";
import { notFound } from "next/navigation";
export const metadata = { title: "Cluster Map" };

export default async function MapPage() {
  const a = await requireSection("map");
  const mode = mapModeFor(a); if (!mode) notFound();
  const points = buildMapPoints(a, ds(), mode, project);
  const districtRank = Object.entries(points.reduce<Record<string, number>>((m, p) => ((m[p.district] = (m[p.district] ?? 0) + p.factories), m), {})).sort((x, y) => y[1] - x[1]).slice(0, 6);
  return (<>
    <PageHeader title="Garment cluster map" desc={mode === "factories" ? "Where factories are concentrated across Bangladesh, with a safety incident layer." : "District-level aggregates. Groups under 5 are hidden."} />
    <div className="mb-4"><Notice tone="warn"><strong>DEMO DATA</strong> — all factories, locations and incidents are fictional. Positions are placed near district centres and are not real addresses. Incident records are reports with a status; unless marked Verified or Closed they are not findings.</Notice></div>
    <ClusterMap outline={OUTLINE} points={points} labels={DISTRICT_LABELS} mode={mode} />
    <Card className="mt-4"><h2 className="font-semibold">Largest concentrations (demo)</h2>
      <ol className="mt-2 grid gap-1 text-sm sm:grid-cols-2 lg:grid-cols-3">{districtRank.map(([d, n]) => <li key={d} className="flex justify-between border-b border-dashed py-1" style={{ borderColor: "var(--border-strong)" }}><span>{d}</span><span className="font-semibold tabular-nums">{n}</span></li>)}</ol></Card>
    <details className="mt-4 text-sm"><summary className="cursor-pointer font-semibold">View as table</summary>
      <Card className="mt-2 overflow-x-auto p-0"><table className="tbl"><thead><tr><Th>Location</Th><Th>District</Th><Th>Factories</Th><Th>Declared workers</Th><Th>Incidents</Th></tr></thead><tbody>{points.slice(0, 200).map((p) => <tr key={p.id}><td>{mode === "factories" ? p.label : p.district}</td><td>{p.district}</td><td>{p.factories}</td><td>{p.workers.toLocaleString()}</td><td>{p.incidents.length}</td></tr>)}</tbody></table></Card></details>
  </>);
}
