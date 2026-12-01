import Link from "next/link";
import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { visibleFactories } from "@/lib/access";
import { PageHeader, Card, StatusBadge, Pill, Notice } from "@/components/ui";
export const metadata = { title: "Factory Directory" };
export default async function Factories() {
  const a = await requireSection("factories");
  const rows = visibleFactories(a, ds());
  return (<>
    <PageHeader title="Factory Directory" desc={`${rows.length} factor${rows.length === 1 ? "y" : "ies"} in your scope.`} />
    <div className="mb-3"><Notice>Membership references are self-declared and <strong>not verified</strong> against BGMEA or BKMEA. No official integration exists.</Notice></div>
    <Card className="overflow-x-auto p-0"><table className="tbl"><thead><tr><th>ID</th><th>Name</th><th>District</th><th>Type</th><th>Declared workers</th><th>Membership (declared)</th><th>Active</th><th>Verification</th></tr></thead><tbody>
      {rows.map((f) => (<tr key={f.id}><td>{f.code}</td><td><Link className="font-semibold text-brand-700 underline" href={`/factories/${f.id}`}>{f.name}</Link></td><td>{f.district}</td><td>{f.type}</td><td className="tabular-nums">{f.declaredWorkers}</td><td>{f.membership} <Pill>unverified</Pill></td><td>{f.active ? "Active" : "Inactive"}</td><td><StatusBadge status={f.verification} /></td></tr>))}</tbody></table></Card>
  </>);
}
