import { requireSection } from "@/lib/guard";
import { PageHeader, Card, Notice, Th } from "@/components/ui";
import { ROLE_LABELS, ROLE_PERMISSIONS, type Permission } from "@/lib/rbac";
import type { RoleCode } from "@/lib/types";
export const metadata = { title: "Roles & Permissions" };
export default async function Roles() {
  await requireSection("admin-roles");
  const roles = Object.keys(ROLE_LABELS) as RoleCode[];
  const perms = Array.from(new Set(roles.flatMap((r) => ROLE_PERMISSIONS[r]))).sort() as Permission[];
  return (<>
    <PageHeader title="Role & Permission Management" desc="Effective permission matrix enforced on the server and mirrored by database RLS." />
    <div className="mb-4"><Notice>The matrix is defined in code (<code>src/lib/rbac.ts</code>) and reviewed through version control, so permission changes are auditable and tested. Runtime editing is intentionally disabled.</Notice></div>
    <Card className="overflow-x-auto p-0"><table className="tbl text-xs"><thead><tr><Th>Permission</Th>{roles.map((r) => <th key={r} className="whitespace-nowrap">{ROLE_LABELS[r].replace(" (proposed portal)", "").split(" ")[0]}<br />{ROLE_LABELS[r].replace(" (proposed portal)", "").split(" ").slice(1).join(" ")}</th>)}</tr></thead><tbody>
      {perms.map((p) => <tr key={p}><td className="font-mono">{p}</td>{roles.map((r) => <td key={r} className="text-center" aria-label={ROLE_PERMISSIONS[r].includes(p) ? "allowed" : "denied"}>{ROLE_PERMISSIONS[r].includes(p) ? "✓" : "–"}</td>)}</tr>)}</tbody></table></Card>
  </>);
}
