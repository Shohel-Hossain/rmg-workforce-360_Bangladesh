import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { PageHeader, Card, Notice, Empty } from "@/components/ui";
import { markReadAction } from "../../actions";
export const metadata = { title: "Notifications" };
export default async function Notifications() {
  await requireSection("notifications"); const ns = ds().notifications.slice(0, 50);
  return (<>
    <PageHeader title="Notifications" actions={<form action={markReadAction}><button className="btn">Mark all read</button></form>} />
    <div className="mb-3"><Notice>In-app notifications are live. Email and SMS are provider-ready but <strong>not connected</strong>: set EMAIL_PROVIDER_API_KEY / SMS_PROVIDER_API_KEY and implement the provider adapter in <code>src/lib/notify.ts</code>. Until then those messages are recorded as “not configured”, never as sent.</Notice></div>
    <Card className="p-0">{ns.length === 0 ? <Empty title="No notifications" /> : <ul className="divide-y">{ns.map((n) => <li key={n.id} className="p-3 text-sm" style={{ borderColor: "var(--border)", fontWeight: n.read ? 400 : 700 }}><div>{n.title} <span className="text-xs font-normal" style={{ color: "var(--muted)" }}>· {n.channel}{n.delivery === "not_configured" ? " · NOT SENT (provider not configured)" : ""}</span></div><div className="font-normal">{n.body}</div></li>)}</ul>}</Card>
  </>);
}
