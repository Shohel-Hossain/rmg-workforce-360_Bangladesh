import { requireSection } from "@/lib/guard";
import { PageHeader, Card, Notice, Th } from "@/components/ui";
import { ROLE_LABELS } from "@/lib/rbac";
import { APP_MODE } from "@/lib/session";
export const metadata = { title: "User Management" };
export default async function Users() {
  await requireSection("admin-users");
  return (<>
    <PageHeader title="User Management" desc="Accounts, role assignment and factory/organisation scope." />
    <div className="mb-4"><Notice tone="warn">{APP_MODE === "demo" ? "Demo mode: these are role presets, not real accounts. User creation, deactivation and role assignment are performed in Supabase Auth + the user_roles table in production; every change is written to the audit log." : "Manage users through Supabase Auth and the user_roles table."}</Notice></div>
    <Card className="overflow-x-auto p-0"><table className="tbl"><thead><tr><Th>Demo account</Th><Th>Role</Th><Th>Scope</Th><Th>Status</Th></tr></thead><tbody>
      {Object.entries(ROLE_LABELS).map(([k, v]) => <tr key={k}><td>demo.{k}</td><td>{v}</td><td>{k.startsWith("factory") ? "Factory F-200" : k === "worker" ? "Worker WR-10021" : k.endsWith("admin") || k === "dife_officer" ? "Organisation (proposed)" : "—"}</td><td>Active (demo)</td></tr>)}</tbody></table></Card>
  </>);
}
