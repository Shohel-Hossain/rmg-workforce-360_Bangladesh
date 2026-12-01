import { requireSection } from "@/lib/guard";
import { PageHeader, Card, Notice } from "@/components/ui";
import { APP_MODE } from "@/lib/session";
import { ROLE_LABELS, can } from "@/lib/rbac";
import { resetDemoAction, setLang } from "../../actions";
import { getLang } from "@/lib/i18n";
export const metadata = { title: "Settings" };
export default async function Settings() {
  const a = await requireSection("settings"); const lang = await getLang();
  return (<>
    <PageHeader title="Settings" />
    <div className="grid gap-4 md:grid-cols-2">
      <Card><h2 className="font-semibold">Account</h2><p className="mt-1 text-sm">Role: {ROLE_LABELS[a.role]}</p><p className="text-sm">Mode: {APP_MODE}</p></Card>
      <Card><h2 className="font-semibold">Language</h2><form action={setLang} className="mt-2 flex gap-2"><button name="lang" value="en" className="btn" disabled={lang === "en"}>English</button><button name="lang" value="bn" className="btn" disabled={lang === "bn"}>বাংলা</button></form></Card>
      {can(a.role, "settings:manage") && (<Card className="md:col-span-2"><h2 className="font-semibold">System configuration</h2>
        <ul className="mt-2 list-disc pl-5 text-sm"><li>Retention: audit logs 7 years · closed grievances 5 years · inactive worker profiles 10 years (draft values for legal review; stored in <code>system_settings</code>).</li><li>Export permissions: defined in the role matrix (Roles &amp; Permissions).</li><li>Demo write protection: demo mode uses an in-memory store and never connects to Supabase.</li></ul>
        {APP_MODE === "demo" && <form action={resetDemoAction} className="mt-3"><button className="btn">Reset demo data</button></form>}</Card>)}
      {!can(a.role, "settings:manage") && <Notice>System configuration is available to Super Administrators only.</Notice>}
    </div></>);
}
