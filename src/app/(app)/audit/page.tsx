import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { PageHeader, Card, Th } from "@/components/ui";
export const metadata = { title: "Audit Logs" };
export default async function Audit() {
  await requireSection("audit");
  return (<>
    <PageHeader title="Audit Logs" desc="Append-only record of access and changes. Most recent first." />
    <Card className="overflow-x-auto p-0"><table className="tbl"><thead><tr><Th>Time</Th><Th>Actor</Th><Th>Role</Th><Th>Action</Th><Th>Entity</Th></tr></thead><tbody>{ds().audit.slice(0, 150).map((x) => <tr key={x.id}><td className="whitespace-nowrap">{x.at.slice(0, 19).replace("T", " ")}</td><td>{x.actor}</td><td>{x.role}</td><td>{x.action}</td><td>{x.entity}</td></tr>)}</tbody></table></Card>
  </>);
}
