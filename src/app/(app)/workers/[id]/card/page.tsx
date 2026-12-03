import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { getWorker, redactWorker, seesFullProfile } from "@/lib/access";
import { can } from "@/lib/rbac";
import { signWorkerId } from "@/lib/qr";
import { getActor } from "@/lib/session";
import type { Section } from "@/lib/rbac";
import { headers } from "next/headers";
import { CardFront, CardBack } from "@/components/id-card";
import { IssueCardForm } from "@/components/forms";
import { PrintButton } from "@/components/print-button";
import { PageHeader, Notice } from "@/components/ui";
import { getLang } from "@/lib/i18n";
import { cardStatus, fmtDate } from "@/lib/idcard";
export const metadata = { title: "Worker ID card" };

export default async function Card({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const role = (await getActor())?.role;
  const a = await requireSection((role === "worker" ? "self-service" : "workers") as Section);
  const d = ds(); const w0 = getWorker(a, d, id); if (!w0) notFound();
  // A factory that only holds a consent-based check may not see or print another factory's card.
  if (!seesFullProfile(a, w0)) notFound();
  const w = redactWorker(a, w0);
  const L = await getLang();
  const status = cardStatus(w); const f = w.idCard ? d.factories.find((x) => x.id === w.idCard!.factoryId) : undefined;
  const canIssue = can(a.role, "workers:update") && !!a.factoryId && w0.currentFactoryId === a.factoryId;
  const h = await headers(); const host = h.get("host") ?? "localhost:3000"; const proto = host.startsWith("localhost") ? "http" : "https";
  const qr = await QRCode.toDataURL(`${proto}://${host}/verify/${signWorkerId(w.id)}`, { margin: 1, width: 240 });
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title={`ID card · ${w.id}`} desc={f ? `Issued by ${f.name}` : "No card issued yet"} actions={w.idCard ? <PrintButton /> : undefined} />
      {w.idCard && f ? (
        <>
          {status !== "valid" && <div className="mb-3 print:hidden"><Notice tone="warn">{status === "expired" ? `This card expired on ${fmtDate(w.idCard.expiresOn)}. ` : "The worker is no longer employed by the factory that issued this card, so it is not valid. "}{canIssue ? "Issue a new card below." : ""}</Notice></div>}
          <div className="grid gap-5 md:grid-cols-2 print:grid-cols-2"><CardFront w={w} f={f} status={status} lang={L} /><CardBack w={w} f={f} qr={qr} status={status} lang={L} /></div>
        </>
      ) : <Notice tone="info">{canIssue ? "No ID card has been issued for this worker yet." : "Your factory has not issued an ID card for this worker yet."}</Notice>}
      {canIssue && <div className="max-w-sm"><IssueCardForm id={w.id} renew={!!w.idCard} /></div>}
      <p className="mt-4 text-xs print:hidden" style={{ color: "var(--muted)" }}>Print on card stock at 86 × 54 mm, or use Print → Save as PDF. The card carries the issuing factory&apos;s name, the worker&apos;s photo (a photo added in demo mode shows only in the browser that added it), and the blood group and emergency contact only if they are on the profile.</p>
    </div>
  );
}
