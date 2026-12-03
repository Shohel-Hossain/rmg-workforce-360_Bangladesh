import Link from "next/link";
import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { getWorker, visibleEvents } from "@/lib/access";
import { getT } from "@/lib/i18n";
import { PageHeader, Card, StatusBadge, humanize, Notice } from "@/components/ui";
import { ChangeRequestForm } from "@/components/forms";
import { disputeAction, consentAction } from "../../actions";
import { notFound } from "next/navigation";
import { WorkerPhoto } from "@/components/worker-photo";
import { ReplyForm } from "@/components/reply-form";
export const metadata = { title: "My Portal" };
export default async function Portal() {
  const a = await requireSection("self-service"); const { t } = await getT();
  const d = ds(); const w = getWorker(a, d, a.workerId ?? ""); if (!w) notFound();
  const evs = visibleEvents(a, d, w.id).sort((x, y) => y.date.localeCompare(x.date));
  const fname = (id: string) => d.factories.find((f) => f.id === id)?.name ?? id;
  const pendingConsent = d.verifications.filter((v) => v.workerId === w.id && v.status === "pending");
  return (<>
    <PageHeader title={`${t("myProfile")}: ${w.name}`} desc={`${w.id} · ${w.designation}`} actions={<Link className="btn" href={`/workers/${w.id}/card`}>{t("downloadId")}</Link>} />
    <div className="grid gap-4 md:grid-cols-2">
      <Card><div className="mb-2 flex items-center gap-3"><WorkerPhoto id={w.id} gender={w.gender} size={56} /><h2 className="font-semibold">{t("myProfile")}</h2></div><p className="text-sm">{w.nameBn} · {w.district} · {w.experienceYears} yrs</p><div className="mt-2"><StatusBadge status={w.verification} /></div>
        <div className="mt-3 flex flex-wrap gap-1">{w.skills.map((s) => <span key={s} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-800">{s}</span>)}</div></Card>
      <Card><h2 className="mb-2 font-semibold">Verification requests</h2>{pendingConsent.length === 0 ? <p className="text-sm">No requests waiting for your consent.</p> : pendingConsent.map((v) => (<div key={v.id} className="mb-2 text-sm"><p>{fname(v.factoryId)} asks to verify your employment history.</p><div className="mt-1 flex gap-2"><form action={consentAction}><input type="hidden" name="id" value={v.id} /><input type="hidden" name="allow" value="1" /><button className="btn btn-primary">Allow</button></form><form action={consentAction}><input type="hidden" name="id" value={v.id} /><input type="hidden" name="allow" value="0" /><button className="btn">Deny</button></form></div></div>))}</Card>
      <Card className="md:col-span-2"><h2 className="mb-2 font-semibold">{t("myHistory")}</h2>
        <ul className="divide-y" style={{ borderColor: "var(--border)" }}>{evs.map((e) => (<li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"><span><span className="font-mono text-xs">{e.date}</span> · {humanize(e.type)} · {fname(e.factoryId)}</span><span className="flex items-center gap-2"><StatusBadge status={e.verification} />{e.verification !== "disputed" && <form action={disputeAction}><input type="hidden" name="id" value={e.id} /><button className="btn text-xs" aria-label={`${t("reportIssue")}: ${e.id}`}>{t("reportIssue")}</button></form>}</span>
          {e.separationCategory && (<div className="basis-full">{e.factoryComment && <blockquote className="border-l-2 pl-3" style={{ borderColor: "var(--border-strong)" }}><span className="text-xs font-semibold">Factory comment</span><p>{e.factoryComment}</p></blockquote>}{e.workerReply && <blockquote className="mt-1 border-l-2 border-emerald-600 pl-3"><span className="text-xs font-semibold">Your reply</span><p>{e.workerReply}</p></blockquote>}<ReplyForm id={e.id} /></div>)}</li>))}</ul></Card>
      <div><h2 className="mb-2 font-semibold">{t("requestCorrection")}</h2><ChangeRequestForm /></div>
      <Card><h2 className="mb-2 font-semibold">Training &amp; skills</h2><p className="text-sm">No training certificates are on file yet. Training records appear here once a provider submits them.</p></Card>
    </div>
    <div className="mt-4"><Notice>Need to raise a bigger problem? Use <Link className="underline" href="/grievances">Grievances</Link>.</Notice></div>
  </>);
}
