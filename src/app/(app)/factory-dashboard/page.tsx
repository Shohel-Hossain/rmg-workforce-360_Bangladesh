import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { computeFactory, profileQuality } from "@/lib/stats";
import { PageHeader, Stat, Notice, Card } from "@/components/ui";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getLang } from "@/lib/i18n";
import { tx } from "@/lib/i18n-ui";
import { LiveIncidentFeed } from "@/components/live-feed";
export const metadata = { title: "Factory Dashboard" };
export default async function FactoryDashboard() {
  const a = await requireSection("factory-dashboard");
  const L = await getLang(); const t = (e: string) => tx(L, e);
  if (!a.factoryId) notFound();
  const s = computeFactory(a.factoryId, ds());
  const q = profileQuality(a.factoryId, ds().workers);
  return (<>
    <PageHeader title={`${t("Factory Dashboard")} — ${s.factory?.name}`} desc={t("You can see and manage only your own factory's authorised records.")} />
    <div className="mb-4"><Notice tone="warn"><strong>{t("DEMO DATA")}</strong> — {t("fictional factory.")}</Notice></div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Stat label={t("Registered workers (on record)")} value={s.totalRegistered} /><Stat label={t("Currently employed")} value={s.currentlyEmployed} /><Stat label={t("New joinings")} value={s.newJoinings} /><Stat label={t("Resignations")} value={s.resignations} />
      <Stat label={t("Retrenchments")} value={s.retrenchments} /><Stat label={t("Terminations")} value={s.terminations} /><Stat label={t("Vacancies (declared)")} value={s.vacancies} /><Stat label={t("Pending verification requests")} value={s.pendingVerification} />
    </div>
    <div className="mt-4"><LiveIncidentFeed /></div>
    <Card className="mt-4">
      <div className="flex flex-wrap items-end justify-between gap-2"><h2 className="font-display text-lg font-extrabold">{t("Worker records: completeness")}</h2><Link className="btn btn-primary" href="/workers/new">{t("Register worker")}</Link></div>
      <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>{t("Covers workers employed at or registered by your factory. A data-quality aid for HR: it is not a rating of any worker and other factories never see it.")}</p>
      <div className="mt-3 flex items-center gap-3"><div className="h-3 flex-1 overflow-hidden rounded-full" style={{ background: "var(--border)" }} role="img" aria-label={`Average completeness ${q.avgPct} percent`}><div className="h-full rounded-full" style={{ width: `${q.avgPct}%`, background: "#0B7F56" }} /></div><span className="font-display text-2xl font-extrabold">{q.avgPct}%</span></div>
      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-5"><Stat label={t("Fully complete")} value={q.complete} /><Stat label={t("No photo")} value={q.noPhoto} /><Stat label={t("NID image missing")} value={q.noNidImage} /><Stat label={t("NID number missing")} value={q.noNidNumber} /><Stat label={t("No emergency contact")} value={q.noEmergency} /></div>
      {q.attention.length > 0 && (<div className="mt-4 overflow-x-auto"><table className="tbl"><thead><tr><th>{t("Worker")}</th><th>{t("Complete")}</th><th>{t("Missing")}</th></tr></thead><tbody>{q.attention.map((r) => (<tr key={r.w.id}><td><Link className="font-semibold underline" href={`/workers/${r.w.id}`}>{r.w.id}</Link> {r.w.name}</td><td>{r.pct}%</td><td className="text-xs">{r.missing.join(", ")}</td></tr>))}</tbody></table></div>)}
    </Card>
    <Card className="mt-4 flex flex-wrap gap-2"><Link className="btn" href="/employment">{t("Record employment event")}</Link><Link className="btn" href="/incidents">{t("Safety & incidents")}</Link><Link className="btn" href={`/factories/${a.factoryId}/3d`}>{t("3D building view")}</Link><Link className="btn" href="/separations">{t("Separations")}</Link><Link className="btn" href="/verification">{t("Verification requests")}</Link></Card>
  </>);
}
