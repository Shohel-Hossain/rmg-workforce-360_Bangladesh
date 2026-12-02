"use client";
import { useState } from "react";
import { IdCard, BadgeCheck, MessageSquareReply, ShieldCheck, Check, EyeOff } from "lucide-react";
import { Avatar } from "./avatar";

const STEPS = [
  { Icon: IdCard, t: "Register once", d: "A worker gets one ID, a WR-number, with a photo and a QR code that confirms it is real.", bg: "#1E2F5C", fg: "#fff", dark: false },
  { Icon: BadgeCheck, t: "Work is recorded", d: "Each joining, transfer and promotion is added by the factory and confirmed by review.", bg: "#C8372D", fg: "#fff", dark: false },
  { Icon: MessageSquareReply, t: "Leaving is a neutral record", d: "The factory states what happened in a short comment. The worker can read it, reply and dispute it.", bg: "#E7A117", fg: "#18264A", dark: true },
  { Icon: ShieldCheck, t: "The next employer asks", d: "The worker decides whether to share. If allowed, the new factory sees the history, comments and replies together.", bg: "#0B7F56", fg: "#fff", dark: false },
] as const;
const JOBS = [
  { when: "Mar 2021", what: "Joined as sewing operator", where: "Sunrise Knit Ltd (demo)" },
  { when: "Sep 2022", what: "Promoted to line leader", where: "Sunrise Knit Ltd (demo)" },
  { when: "Jun 2024", what: "Separation: resignation", where: "Sunrise Knit Ltd (demo)", sep: true },
];
const COMMENT = "Resigned to move back to the home district. Notice period served and handover completed.";
const REPLY = "I served the full notice period and handed over my line.";

function QrMock() {
  const cells = Array.from({ length: 49 }, (_, i) => ((i * 7 + (i >> 3) * 3) % 5 < 2) || [0, 1, 7, 8, 5, 6, 12, 13, 35, 36, 42, 43].includes(i));
  return <svg width="64" height="64" viewBox="0 0 7 7" role="img" aria-label="Sample QR code" className="rounded bg-white p-1">{cells.map((on, i) => on ? <rect key={i} x={i % 7} y={Math.floor(i / 7)} width="1" height="1" fill="#18264A" /> : null)}</svg>;
}

/** A small, fictional walk-through of one worker's record. The visitor can reply, dispute and allow or deny sharing. */
export function RecordDemo() {
  const [step, setStep] = useState(0);
  const [reply, setReply] = useState(false);
  const [dispute, setDispute] = useState(false);
  const [share, setShare] = useState(false);
  const show = (i: number) => step >= i;
  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); setStep((i + 1) % 4); document.getElementById(`rd-tab-${(i + 1) % 4}`)?.focus(); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); setStep((i + 3) % 4); document.getElementById(`rd-tab-${(i + 3) % 4}`)?.focus(); }
  };
  return (
    <div>
      <div role="tablist" aria-label="Steps in a worker's record" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(({ Icon, t, d, bg, fg, dark }, i) => {
          const on = step === i;
          return (
            <button key={t} id={`rd-tab-${i}`} role="tab" aria-selected={on} aria-controls="rd-panel" tabIndex={on ? 0 : -1} onClick={() => setStep(i)} onKeyDown={(e) => onKey(e, i)}
              className={`swatch ${dark ? "swatch-dark" : ""} flex min-h-[15rem] flex-col rounded-2xl p-6 text-left transition-transform duration-200 focus-visible:outline-offset-2 ${on ? "-translate-y-1.5 shadow-2xl" : "opacity-80 hover:-translate-y-0.5 hover:opacity-100"}`}
              style={{ background: bg, color: fg, boxShadow: on ? `0 18px 30px -14px ${bg}` : undefined }}>
              <span className="flex items-center justify-between"><Icon size={26} aria-hidden /><span className="text-sm font-semibold opacity-80">Step {i + 1}</span></span>
              <span className="mt-auto block pt-8 font-display text-2xl font-extrabold leading-tight">{t}</span>
              <span className="mt-2 block text-sm leading-relaxed opacity-90">{d}</span>
            </button>);
        })}
      </div>

      <div id="rd-panel" role="tabpanel" aria-labelledby={`rd-tab-${step}`} className="mt-4 overflow-hidden rounded-2xl border bg-[var(--surface)]" style={{ borderColor: "var(--border-strong)" }}>
        <div className="grid md:grid-cols-[17rem_1fr]">
          <div className="flex items-center gap-4 border-b p-5 md:flex-col md:items-start md:border-b-0 md:border-r" style={{ borderColor: "var(--border)" }}>
            <Avatar id="WR-100777" gender="female" size={72} label="Illustrated demo portrait" />
            <div><div className="font-display text-xl font-extrabold">Nasrin Akter</div><div className="font-mono text-sm" style={{ color: "var(--muted)" }}>WR-100777</div>
              <div className="mt-2 flex items-center gap-3">{show(0) && <QrMock />}<span className="text-xs leading-snug" style={{ color: "var(--muted)" }}>Fictional person.<br />Illustrated portrait.</span></div></div>
          </div>
          <div className="p-5" aria-live="polite">
            {step === 0 && <p className="text-[15px]">One ID follows Nasrin to every factory. Her photo and QR code are checked once, not at every job. No work history is recorded yet.</p>}
            {step >= 1 && (
              <ol className="space-y-3">
                {JOBS.filter((j) => (step >= 2 ? true : !j.sep)).map((j) => (
                  <li key={j.when} className="rounded-lg border p-3" style={{ borderColor: "var(--border)" }}>
                    <div className="flex flex-wrap items-center gap-2 text-sm"><span className="font-mono text-xs" style={{ color: "var(--muted)" }}>{j.when}</span><strong>{j.what}</strong><span style={{ color: "var(--muted)" }}>· {j.where}</span>
                      {step === 3 && !share ? null : <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${j.sep && dispute ? "bg-amber-100 text-amber-950" : "bg-emerald-100 text-emerald-900"}`}><Check size={12} aria-hidden />{j.sep && dispute ? "Disputed" : "Verified"}</span>}</div>
                    {j.sep && step >= 2 && (
                      <div className="mt-2 space-y-2 text-sm">
                        {step === 3 && !share ? <p className="flex items-center gap-2" style={{ color: "var(--muted)" }}><EyeOff size={16} aria-hidden />Not shared. Nasrin has not allowed this.</p> : (<>
                          {dispute && step === 3 ? <p className="rounded bg-amber-100 p-2 text-amber-950">The factory comment is hidden from the hiring factory while the dispute is reviewed.</p>
                            : <blockquote className="border-l-2 pl-3" style={{ borderColor: "var(--border-strong)" }}><span className="text-xs font-semibold">Factory comment</span><p>{COMMENT}</p></blockquote>}
                          {reply && <blockquote className="border-l-2 border-emerald-600 pl-3"><span className="text-xs font-semibold">Nasrin&apos;s reply</span><p>{REPLY}</p></blockquote>}
                        </>)}
                        {step === 2 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            <button type="button" className="btn text-xs" aria-pressed={reply} onClick={() => setReply((v) => !v)}>{reply ? "Remove my reply" : "Add my reply"}</button>
                            <button type="button" className="btn text-xs" aria-pressed={dispute} onClick={() => setDispute((v) => !v)}>{dispute ? "Withdraw dispute" : "Dispute this record"}</button>
                          </div>)}
                      </div>)}
                  </li>))}
              </ol>)}
            {step === 3 && (
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl p-3" style={{ background: "var(--bg)" }}>
                <button type="button" role="switch" aria-checked={share} onClick={() => setShare((v) => !v)} className="relative h-7 w-12 shrink-0 rounded-full transition-colors" style={{ background: share ? "#0B7F56" : "var(--border-strong)" }}>
                  <span className="absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all" style={{ left: share ? "1.5rem" : "0.125rem" }} /><span className="sr-only">Allow Meghna Garments to see this history</span></button>
                <p className="text-sm"><strong>Allow Meghna Garments (hiring, demo)</strong> to see this history.<br /><span style={{ color: "var(--muted)" }}>{share ? (dispute ? "They see the jobs, the separation category and your reply. The comment stays hidden while it is disputed." : "They see the jobs, the separation category, the comment and the reply. Nothing else.") : "They see nothing. There is no list, score or flag they can look up."}</span></p>
              </div>)}
          </div>
        </div>
      </div>
      <p className="mt-2 text-xs" style={{ color: "var(--muted)" }}>Everything here is a fictional demo. Try the buttons: this is how the real record is meant to behave.</p>
    </div>
  );
}
