import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { getWorker, redactWorker, visibleEvents } from "@/lib/access";
import { can } from "@/lib/rbac";
import { PageHeader, Card, StatusBadge, Pill, Notice, humanize, Empty } from "@/components/ui";
import { verifyWorkerAction } from "@/app/actions";
import { getActor } from "@/lib/session";
import { WorkerPhoto } from "@/components/worker-photo";
import { completeness } from "@/lib/completeness";
import { maskNid } from "@/lib/nid";
import { seesFullProfile } from "@/lib/access";
import { EditProfileForm } from "@/components/forms";
import { ReplyForm } from "@/components/reply-form";

export default async function WorkerProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const role = (await getActor())?.role;
  const a = await requireSection(role === "worker" ? "self-service" : "workers");
  const d = ds();
  const w0 = getWorker(a, d, id); if (!w0) notFound();
  const w = redactWorker(a, w0);
  const evs = visibleEvents(a, d, id).sort((x, y) => x.date.localeCompare(y.date));
  const fname = (fid: string) => d.factories.find((f) => f.id === fid)?.name ?? fid;
  const seps = evs.filter((e) => e.separationCategory);
  const showAudit = can(a.role, "audit:read");
  const audit = showAudit ? d.audit.filter((x) => x.entity === id).slice(0, 20) : [];
  const requests = (a.role === "worker" || can(a.role, "changes:approve")) ? d.changes.filter((c) => c.workerId === id) : [];
  const vrs = d.verifications.filter((v) => v.workerId === id && (a.role === "worker" || can(a.role, "workers:read:any") || v.factoryId === a.factoryId));
  const last = w.lastFactoryId ? fname(w.lastFactoryId) : "—";
  return (
    <>
      <PageHeader title={`${w.id} · ${w.name}`} desc={w.nameBn}
        actions={<>
          <Link className="btn" href={`/workers/${w.id}/card`}>ID card</Link>
          {can(a.role, "workers:verify") && w.verification !== "verified" && <form action={verifyWorkerAction}><input type="hidden" name="id" value={w.id} /><button className="btn btn-primary">Mark verified</button></form>}
        </>} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <div className="mb-3 flex items-center gap-3">
            <WorkerPhoto id={w.id} gender={w0.gender} size={72} />
            <div><h2 className="font-semibold">Personal information</h2><p className="text-xs" style={{ color: "var(--muted)" }}>Illustrated placeholder. A photo added in demo mode stays in the browser that added it.</p></div>
          </div>
          <dl className="grid grid-cols-2 gap-y-1 text-sm">
            {([["Designation", w.designation], ["Department", w.department], ["Experience", `${w.experienceYears} years`], ["Status", humanize(w.status)], ["Last factory", last], ["District", w.district], ["Registered", w.registeredAt], ["Date of birth", w.dob], ["Contact", w.phone], ["Address", w.address], ["Gender", w.gender ?? "Restricted"], ["Education", w.education]] as [string, string][]).map(([k, v]) => (<div key={k} className="contents"><dt style={{ color: "var(--muted)" }}>{k}</dt><dd className="font-medium">{v}</dd></div>))}
          </dl>
          {seesFullProfile(a, w0) && (() => { const c = completeness(w0); const full = w; return (
            <div className="mt-4 border-t pt-3 text-sm" style={{ borderColor: "var(--border)" }}>
              <h3 className="font-semibold">Identity, family and documents</h3>
              <dl className="mt-1 grid grid-cols-2 gap-y-1">
                {([["NID / birth reg.", maskNid(full.nidLast4)], ["Father", full.fatherName ?? "Not recorded"], ["Mother", full.motherName ?? "Not recorded"], ["Permanent address", full.permanentAddress ?? "Not recorded"], ["Emergency contact", full.emergencyName ? `${full.emergencyName} (${full.emergencyRelation ?? "—"}) ${full.emergencyPhone ?? ""}` : "Not recorded"], ["Wage payment", full.wageMethod ? humanize(full.wageMethod) : "Not recorded"], ["Photo provided", full.docs?.photo ? "Yes" : "No"], ["NID front / back", `${full.docs?.nidFront ? "Yes" : "No"} / ${full.docs?.nidBack ? "Yes" : "No"}`]] as [string, string][]).map(([k, v]) => (<div key={k} className="contents"><dt style={{ color: "var(--muted)" }}>{k}</dt><dd>{v}</dd></div>))}
              </dl>
              <p className="mt-2 text-xs" style={{ color: "var(--muted)" }}>Profile {c.pct}% complete{c.missing.length ? `. Missing: ${c.missing.join(", ")}.` : "."} This is a data-quality aid for HR only, not a rating of the worker. Full NID numbers and document images are not shown here.</p>
              {can(a.role, "workers:update") && c.missing.length > 0 && <details className="mt-3"><summary className="cursor-pointer font-semibold underline">Complete this profile</summary><EditProfileForm id={w.id} have={{ photo: !!full.docs?.photo, nidFront: !!full.docs?.nidFront, nidBack: !!full.docs?.nidBack, nid: !!full.nidLast4 }} /></details>}
            </div>); })()}
          <div className="mt-3 flex items-center gap-2 text-sm">Profile: <StatusBadge status={w.verification} /></div>
          {(w.address === "Restricted" || w.dob === "Restricted") && <p className="mt-2 text-xs" style={{ color: "var(--muted)" }}>Some fields are restricted for your role.</p>}
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="mb-2 font-semibold">Employment timeline</h2>
          {evs.length === 0 ? <Empty title="No employment records visible" desc="Records from other factories are shown only after the worker consents to verification." /> : (
            <ol className="relative ml-2 space-y-3 border-l pl-4" style={{ borderColor: "var(--border)" }}>
              {evs.map((e) => (
                <li key={e.id}>
                  <div className="flex flex-wrap items-center gap-2 text-sm"><span className="font-mono text-xs" style={{ color: "var(--muted)" }}>{e.date}</span><span className="font-semibold">{humanize(e.type)}</span><span>· {fname(e.factoryId)}</span><StatusBadge status={e.verification} /></div>
                  {e.verification === "disputed" && <p className="mt-1 text-xs text-orange-900">Disputed by the worker. This record is under review and is not presented as verified fact.</p>}
                </li>))}
            </ol>)}
          <p className="mt-3 text-xs" style={{ color: "var(--muted)" }}>Status labels: Verified = confirmed by review · Pending = awaiting review · Unverified = not yet reviewed · Disputed = challenged by the worker.</p>
        </Card>
        <Card><h2 className="mb-2 font-semibold">Skills &amp; training</h2><div className="flex flex-wrap gap-1">{w.skills.length ? w.skills.map((s) => <Pill key={s}>{s}</Pill>) : <span className="text-sm">None recorded</span>}</div><p className="mt-2 text-xs" style={{ color: "var(--muted)" }}>No training certificates are on file for this profile.</p></Card>
        <Card className="lg:col-span-2">
          <h2 className="mb-2 font-semibold">Separation history</h2>
          {seps.length === 0 ? <p className="text-sm">No separations visible to you.</p> : (
            <ul className="space-y-3">
              {seps.map((e) => (
                <li key={e.id} className="rounded-lg border p-3 text-sm" style={{ borderColor: "var(--border)" }}>
                  <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs" style={{ color: "var(--muted)" }}>{e.date}</span><span className="font-semibold">{humanize(e.separationCategory!)}</span><span>· {fname(e.factoryId)}</span><StatusBadge status={e.verification} /></div>
                  <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>Settlement: {can(a.role, "separation:settlement:view") || a.role === "worker" ? "Not recorded (demo)" : "Restricted"}</p>
                  {e.factoryComment ? <blockquote className="mt-2 border-l-2 pl-3" style={{ borderColor: "var(--border-strong)" }}><span className="text-xs font-semibold">Factory comment</span><p>{e.factoryComment}</p></blockquote>
                    : e.verification === "disputed" ? <p className="mt-2 text-xs text-orange-900">The factory comment is hidden from other factories while the worker&apos;s dispute is reviewed.</p> : <p className="mt-2 text-xs" style={{ color: "var(--muted)" }}>No factory comment was recorded.</p>}
                  {e.workerReply && <blockquote className="mt-2 border-l-2 border-emerald-600 pl-3"><span className="text-xs font-semibold">Worker reply</span><p>{e.workerReply}</p></blockquote>}
                  {a.role === "worker" && <ReplyForm id={e.id} />}
                </li>))}
            </ul>)}
          <div className="mt-2"><Notice>A separation is a neutral record. It is not a finding of misconduct and carries no score.</Notice></div>
        </Card>
        <Card><h2 className="mb-2 font-semibold">Verification records</h2>{vrs.length === 0 ? <p className="text-sm">None.</p> : <ul className="space-y-1 text-sm">{vrs.map((v) => <li key={v.id}>{v.id} · {fname(v.factoryId)} · {v.status} · consent {v.consent ? "given" : "not given"}</li>)}</ul>}</Card>
        <Card><h2 className="mb-2 font-semibold">Documents</h2><p className="text-sm">Documents are stored in a private bucket and are visible only to the worker and platform administrators. Upload is not available in demo mode.</p></Card>
        <Card><h2 className="mb-2 font-semibold">Worker requests</h2>{requests.length === 0 ? <p className="text-sm">No requests visible.</p> : <ul className="space-y-1 text-sm">{requests.map((c) => <li key={c.id}>{c.id} · {c.field} → {c.newValue} · {c.status}</li>)}</ul>}</Card>
        <Card className="lg:col-span-3"><h2 className="mb-2 font-semibold">Audit history</h2>{!showAudit ? <p className="text-sm">Audit history is visible to auditors and administrators.</p> : audit.length === 0 ? <p className="text-sm">No entries.</p> : <ul className="text-sm">{audit.map((x) => <li key={x.id}>{x.at.slice(0, 16)} · {x.actor} · {x.action}</li>)}</ul>}</Card>
      </div>
    </>
  );
}
