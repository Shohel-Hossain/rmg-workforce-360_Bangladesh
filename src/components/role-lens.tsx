"use client";
import { useRef, useState, type KeyboardEvent } from "react";
import { UserRound, Building2, Search, FlaskConical, Check, X } from "lucide-react";

const ROLES = [
  { id: "worker", Icon: UserRound, label: "Worker", color: "#0B7F56", line: "Your record, in your hands.",
    sees: ["Your jobs and the factory's separation comment, with your reply beside it", "Who asked to verify you, and a switch to allow or deny", "Your ID card and a way to dispute or correct anything"],
    not: ["Other workers' records", "Anything a factory wrote in its internal notes"] },
  { id: "hr", Icon: Building2, label: "Factory HR", color: "#C8372D", line: "Your factory, completely. Others, only with consent.",
    sees: ["Register workers, issue ID cards, record joinings and separations", "A completeness view of your own worker records", "A live feed of safety reports from other factories, each with its status"],
    not: ["A worker's history at another factory unless the worker allowed it", "Any blacklist or score: there is none"] },
  { id: "inspector", Icon: Search, label: "Inspector", color: "#2F4FA3", line: "Where the risk is, and what is verified.",
    sees: ["The cluster map with the safety layer by district and year", "The review queue: reports waiting to be verified", "Each factory's right of reply next to the report"],
    not: ["Worker identity in anonymous reports", "A report called a finding before it is verified"] },
  { id: "researcher", Icon: FlaskConical, label: "Researcher", color: "#E7A117", line: "Patterns, never people.",
    sees: ["Aggregated statistics by district, year and job category", "Exports that are checked on the server every time"],
    not: ["Names, IDs, phone numbers or addresses", "Any group smaller than 5 people: those are hidden"] },
] as const;

/** Four seats, one platform. Keyboard: arrow keys move between tabs. */
export function RoleLens() {
  const [i, setI] = useState(0); const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const r = ROLES[i];
  const key = (e: KeyboardEvent) => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; e.preventDefault(); const n = (i + (e.key === "ArrowRight" ? 1 : ROLES.length - 1)) % ROLES.length; setI(n); refs.current[n]?.focus(); };
  return (
    <div>
      <div id="lens-tabs" role="tablist" aria-label="Choose who you are" onKeyDown={key} className="flex flex-wrap gap-2">
        {ROLES.map((x, n) => (
          <button key={x.id} ref={(el) => { refs.current[n] = el; }} role="tab" id={`lens-tab-${x.id}`} aria-selected={i === n} aria-controls="lens-panel" tabIndex={i === n ? 0 : -1} onClick={() => setI(n)}
            className="inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-bold transition" style={i === n ? { background: x.color, borderColor: x.color, color: x.id === "researcher" ? "#18264A" : "#fff" } : { borderColor: "var(--border-strong)", color: "var(--text)", background: "var(--surface)" }}>
            <x.Icon size={16} aria-hidden />{x.label}
          </button>))}
      </div>
      <div role="tabpanel" id="lens-panel" aria-labelledby={`lens-tab-${r.id}`} key={r.id} className="mt-6 grid gap-0 overflow-hidden rounded-2xl border md:grid-cols-[1.2fr_1fr]" style={{ borderColor: "var(--border-strong)", animation: "pop .35s both" }}>
        <div className="p-6 sm:p-8" style={{ background: "var(--surface)" }}>
          <div className="font-display text-2xl font-extrabold text-[var(--text)]">{r.line}</div>
          <ul className="mt-4 space-y-3">{r.sees.map((s) => (<li key={s} className="flex gap-3 text-[15px] text-[var(--text)]"><Check size={20} className="mt-0.5 shrink-0" style={{ color: r.color }} aria-hidden /><span><span className="sr-only">You see: </span>{s}</span></li>))}</ul>
        </div>
        <div className="p-6 sm:p-8 text-white" style={{ background: "#18264A" }}>
          <div className="font-display text-lg font-extrabold">What this seat never sees</div>
          <ul className="mt-4 space-y-3">{r.not.map((s) => (<li key={s} className="flex gap-3 text-[15px]"><X size={20} className="mt-0.5 shrink-0 text-[#F5B7AE]" aria-hidden /><span>{s}</span></li>))}</ul>
        </div>
      </div>
    </div>
  );
}
