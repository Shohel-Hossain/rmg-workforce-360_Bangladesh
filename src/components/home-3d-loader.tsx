"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Pillar } from "./home-3d";

const HomeMap3D = dynamic(() => import("./home-3d").then((m) => m.HomeMap3D), { ssr: false });
const GarmentSpin = dynamic(() => import("./home-3d").then((m) => m.GarmentSpin), { ssr: false });

export type Cap = { webgl: boolean; reduced: boolean; light: boolean };
/** Decides client-side whether 3D is appropriate. Anything uncertain falls back to the static content. */
export function useCapability(): Cap | null {
  const [c, setC] = useState<Cap | null>(null);
  useEffect(() => {
    let webgl = false;
    try { const cv = document.createElement("canvas"); webgl = !!(cv.getContext("webgl2") || cv.getContext("webgl")); } catch { webgl = false; }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    const light = !!nav.connection?.saveData || (nav.deviceMemory !== undefined && nav.deviceMemory <= 2);
    setC({ webgl, reduced, light });
  }, []);
  return c;
}

/** Hero: an embroidery hoop holding the map. 3D by default when the device can handle it, with a visible 2D/3D switch. `children` is the static 2D map. */
export function Hero3D({ rings, pillars, children }: { rings: [number, number][][]; pillars: Pillar[]; children: ReactNode }) {
  const cap = useCapability();
  const [mode, setMode] = useState<"auto" | "2d">("auto");
  const [hover, setHover] = useState<string | null>(null); const [picked, setPicked] = useState<string | null>(null);
  const activeName = hover ?? picked; const active = pillars.find((p) => p.district === activeName) ?? null; const total = pillars.reduce((s, p) => s + p.n, 0);
  const can = !!cap?.webgl && !cap.light;
  const use3d = can && mode !== "2d";
  const top = [...pillars].sort((a, b) => b.n - a.n).slice(0, 4);
  return (
    <div className="mx-auto w-full max-w-[540px]">
      <div className="relative aspect-square rounded-full p-[3.4%]" style={{ background: "conic-gradient(from 200deg,#E4C58F,#B98B4B,#EBD3A3,#A57738,#E4C58F)", boxShadow: "0 36px 60px -26px rgba(24,38,74,.55), inset 0 0 0 2px rgba(255,255,255,.4)" }}>
        <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-11 -translate-x-1/2 rounded-md" style={{ background: "linear-gradient(#cfd6e4,#8f9bb4)", boxShadow: "0 2px 4px rgba(0,0,0,.25)" }} />
        <div className="relative h-full w-full overflow-hidden rounded-full" style={{ background: "radial-gradient(circle at 50% 38%, #26407f 0%, #16224a 72%)", boxShadow: "inset 0 8px 28px rgba(0,0,0,.5)" }}>
          <div aria-hidden className="weave absolute inset-0 opacity-70" />
          {use3d && cap ? <div className="absolute inset-0"><HomeMap3D rings={rings} pillars={pillars} reduced={cap.reduced} ix={{ active: activeName, onHover: setHover, onPick: (d) => setPicked((v) => (v === d ? null : d)) }} /></div> : <div className="absolute inset-0 grid place-items-center p-[10%]">{children}</div>}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs" style={{ color: "var(--muted)" }}>
        {can ? (
          <div role="group" aria-label="Map view" className="inline-flex overflow-hidden rounded-lg border text-xs font-semibold" style={{ borderColor: "var(--border-strong)" }}>
            {(["3d", "2d"] as const).map((m) => { const on = (use3d ? "3d" : "2d") === m; return (<button key={m} type="button" aria-pressed={on} onClick={() => setMode(m === "2d" ? "2d" : "auto")} className={`px-3 py-1 ${on ? "bg-dye-800 text-white" : "bg-[var(--surface)]"}`}>{m.toUpperCase()}</button>); })}
          </div>
        ) : <span />}
        <ul className="flex flex-wrap gap-1.5" aria-label="Largest clusters. Select one to highlight it">{top.map((p) => { const on = picked === p.district; return (<li key={p.district}><button type="button" aria-pressed={on} onClick={() => setPicked(on ? null : p.district)} className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${on ? "border-emerald-600 bg-emerald-600 text-white" : "bg-[var(--surface)] hover:border-emerald-600"}`} style={on ? undefined : { borderColor: "var(--border-strong)" }}><span className={`h-2 w-2 rounded-full ${on ? "bg-white" : "bg-emerald-500"}`} aria-hidden />{p.district} <strong>{p.n}</strong></button></li>); })}</ul>
      </div>
      <p className="mt-3 min-h-[2.5rem] text-sm" aria-live="polite" style={{ color: "var(--text)" }}>{active ? <><strong>{active.district}</strong>: {active.n} fictional factories, {Math.round((active.n / total) * 100)}% of the demo towers shown.</> : <span style={{ color: "var(--muted)" }}>{use3d ? "Hover, tap or pick a district to lift its tower." : "Select a bubble on the map."}</span>}</p>
      <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>Tower height is the number of factories in a district (fictional demo data). Districts with fewer than 5 factories are hidden.</p>
    </div>
  );
}

/** Loads the spinning garment only once the card scrolls into view. */
export function LazyGarment({ className }: { className?: string }) {
  const cap = useCapability(); const ref = useRef<HTMLDivElement>(null); const [seen, setSeen] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: "120px" }); io.observe(el); return () => io.disconnect(); }, []);
  const on = !!cap?.webgl && !cap.light && seen;
  return <div ref={ref} className={className} aria-hidden={!on}>{on && cap ? <GarmentSpin reduced={cap.reduced} /> : null}</div>;
}

const FactoryScene = dynamic(() => import("./home-factory").then((m) => m.FactoryScene), { ssr: false });
type Pulse = { total: number; verified: number; underReview: number; reported: number; open: number };
/** Landing-page control room: a 3D factory plus a live, aggregate-only count of safety reports. No names, no places, no text. */
export function LiveFactory({ initial }: { initial: Pulse }) {
  const cap = useCapability();
  const [p, setP] = useState<Pulse>(initial); const [added, setAdded] = useState(0); const [ok, setOk] = useState(true);
  const last = useRef(initial.total);
  useEffect(() => {
    const t = setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      try { const r = await fetch("/api/public/pulse", { cache: "no-store" }); if (!r.ok) throw new Error(); const j = (await r.json()) as Pulse; if (j.total > last.current) { const delta = j.total - last.current; last.current = j.total; setAdded((a) => a + delta); } setP(j); setOk(true); } catch { setOk(false); }
    }, 6000);
    return () => clearInterval(t);
  }, []);
  const on = !!cap?.webgl && !cap.light;
  const rows: [number, string, string][] = [[p.total, "reports on record", "#E8EEFF"], [p.verified, "verified", "#6FE8B7"], [p.underReview, "under review", "#F5C65A"], [p.reported, "reported, not verified", "#F5B7AE"]];
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1.25fr_0.75fr]">
      <div className="relative h-[360px] overflow-hidden rounded-2xl sm:h-[460px]" style={{ background: "radial-gradient(circle at 50% 30%, #2a4290 0%, #121c3f 75%)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}>
        {on && cap ? <FactoryScene open={p.open} reduced={cap.reduced} /> : <div className="grid h-full place-items-center px-6 text-center text-sm text-dye-100/80">3D view is off on this device. The live counts still update.</div>}
        <span className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-black/30 px-3 py-1 text-xs font-semibold text-white"><span aria-hidden className={`h-2 w-2 rounded-full ${ok ? "animate-pulse bg-[#6FE8B7]" : "bg-slate-400"}`} />{ok ? "Live" : "Reconnecting"}</span>
        <span className="pointer-events-none absolute bottom-3 left-4 text-[11px] text-dye-100/70">Drag to turn · one cone per open report</span>
      </div>
      <div className="text-white">
        <h2 className="font-display text-4xl font-extrabold leading-tight sm:text-5xl">When a factory reports, everyone sees it</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-dye-100/85">Signed-in factories see each other&apos;s reports as they arrive, with the status attached. Here you see only the totals.</p>
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4" aria-live="polite">{rows.map(([n, l, c]) => (<div key={l}><dt className="text-xs text-dye-100/70">{l}</dt><dd className="font-display text-4xl font-extrabold leading-none tabular-nums" style={{ color: c }}>{n}</dd></div>))}</dl>
        <p role="status" className="mt-4 min-h-[1.25rem] text-sm font-semibold text-[#F5C65A]">{added > 0 ? `${added} new report${added > 1 ? "s" : ""} since you opened this page` : ""}</p>
        <p className="mt-2 text-xs text-dye-100/60">Demo data is fictional. A report is not a finding until it is verified.</p>
      </div>
    </div>
  );
}
