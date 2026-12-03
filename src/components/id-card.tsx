import type { Worker, Factory } from "@/lib/types";
import { WorkerPhoto } from "./worker-photo";
import { tx, type UiLang } from "@/lib/i18n-ui";
import { accentFor, monogram, fmtDate, type CardStatus } from "@/lib/idcard";

/** Physical-card look: fixed paper colours on purpose (a printed card does not follow dark mode). CR80 proportions. */
const CARD = "relative aspect-[1.586/1] w-full overflow-hidden rounded-[14px] bg-white text-[#14203d] shadow-lg ring-1 ring-black/10 print:shadow-none";
const STATUS_TXT: Record<CardStatus, string> = { valid: "Valid", expired: "Expired", previous_employer: "Not valid: issued by a previous employer", none: "" };

export function CardFront({ w, f, status, lang = "en" }: { w: Worker; f: Factory; status: CardStatus; lang?: UiLang }) {
  const t = (e: string) => tx(lang, e);
  const c = accentFor(f.id); const card = w.idCard!;
  return (
    <div className={CARD} id="id-front" aria-label={`ID card front, ${f.name}`}>
      <div className="flex items-center gap-2.5 px-4 py-2.5 text-white" style={{ background: c }}>
        <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-white/95 font-display text-sm font-extrabold" style={{ color: c }}>{monogram(f)}</span>
        <div className="min-w-0 leading-tight"><div className="truncate font-display text-[15px] font-extrabold">{f.name}</div><div className="truncate text-[10px] opacity-85">{f.district}, {f.division} · {t("Employee ID")}</div></div>
      </div>
      <div aria-hidden className="absolute inset-x-0 top-[52px] h-1" style={{ backgroundImage: `repeating-linear-gradient(90deg, ${c} 0 8px, transparent 8px 14px)`, opacity: 0.35 }} />
      <div className="flex gap-3.5 px-4 pt-4">
        <div className="shrink-0 overflow-hidden rounded-lg ring-2" style={{ ["--tw-ring-color" as string]: c }}><WorkerPhoto id={w.id} gender={w.gender} size={92} /></div>
        <div className="min-w-0 flex-1 leading-snug">
          <div className="truncate font-display text-[19px] font-extrabold">{w.name}</div>
          {w.nameBn && <div lang="bn" className="truncate text-[13px] text-[#44506f]">{w.nameBn}</div>}
          <div className="mt-1 truncate text-[13px] font-semibold" style={{ color: c }}>{w.designation}</div>
          <div className="truncate text-[11px] text-[#44506f]">{w.department} {t("department")}</div>
          <div className="mt-1.5 font-mono text-[13px] font-bold tracking-wide">{w.id}</div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 px-4 pb-2.5 text-[10px]">
        <div><div className="text-[#6b7694]">{t("Valid until")}</div><div className="text-[12px] font-bold">{fmtDate(card.expiresOn)}</div></div>
        {w.bloodGroup && <div className="text-center"><div className="text-[#6b7694]">{t("Blood group")}</div><div className="rounded px-2 text-[13px] font-extrabold text-white" style={{ background: "#C8372D" }}>{w.bloodGroup}</div></div>}
        <div className="text-right"><div className="text-[#6b7694]">{t("Card no.")}</div><div className="font-mono text-[10px] font-semibold">{card.serial}</div></div>
      </div>
      {status !== "valid" && <div className="pointer-events-none absolute inset-0 grid place-items-center"><span className="-rotate-12 rounded border-4 border-[#C8372D] bg-white/80 px-3 py-1 font-display text-xl font-extrabold uppercase tracking-wider text-[#C8372D]">{status === "expired" ? t("Expired") : t("Not valid")}</span></div>}
    </div>
  );
}

export function CardBack({ w, f, qr, status, lang = "en" }: { w: Worker; f: Factory; qr: string; status: CardStatus; lang?: UiLang }) {
  const t = (e: string) => tx(lang, e);
  const c = accentFor(f.id); const card = w.idCard!;
  return (
    <div className={CARD} id="id-back" aria-label={`ID card back, ${f.name}`}>
      <div className="h-2.5" style={{ background: c }} />
      <div className="grid grid-cols-[1fr_auto] gap-3 px-4 pt-3">
        <div className="min-w-0 space-y-1.5 text-[11px] leading-snug">
          <div><div className="text-[#6b7694]">{t("If found, return to")}</div><div className="font-bold">{f.name}</div><div className="text-[#44506f]">{f.address}</div>{f.hrContact && <div className="text-[#44506f]">HR: {f.hrContact}</div>}</div>
          {(w.emergencyName || w.emergencyPhone) && <div><div className="text-[#6b7694]">{t("Emergency contact")}</div><div className="font-bold">{w.emergencyName}{w.emergencyRelation ? ` (${w.emergencyRelation})` : ""}</div><div className="font-mono">{w.emergencyPhone}</div></div>}
          <div className="text-[#44506f]">Issued {fmtDate(card.issuedOn)} · Valid until {fmtDate(card.expiresOn)}</div>
        </div>
        <div className="text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt={`QR code to check the status of ${w.id}`} width={92} height={92} className="h-[92px] w-[92px]" />
          <div className="mt-0.5 text-[9px] text-[#6b7694]">{t("Scan to check status")}</div>
        </div>
      </div>
      <p className="absolute inset-x-4 bottom-2 text-[8.5px] leading-tight text-[#6b7694]">Property of {f.name.replace(/\.$/, "")}. Not a government ID and not proof of nationality. Issued through RMG WORKFORCE 360, a concept platform; this is a demo card for a fictional person.{status !== "valid" ? ` Status: ${STATUS_TXT[status]}.` : ""}</p>
    </div>
  );
}
