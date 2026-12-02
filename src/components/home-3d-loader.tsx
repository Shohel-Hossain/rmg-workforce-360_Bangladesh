"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Pillar } from "./home-3d";

const HomeMap3D = dynamic(() => import("./home-3d").then((m) => m.HomeMap3D), { ssr: false });
const GarmentSpin = dynamic(() => import("./home-3d").then((m) => m.GarmentSpin), { ssr: false });

type Cap = { webgl: boolean; reduced: boolean; light: boolean };
/** Decides client-side whether 3D is appropriate. Anything uncertain falls back to the static content. */
function useCapability(): Cap | null {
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

/** Hero: 3D map by default when the device can handle it, with a visible 2D/3D switch. `children` is the static 2D map. */
export function Hero3D({ rings, pillars, children }: { rings: [number, number][][]; pillars: Pillar[]; children: ReactNode }) {
  const cap = useCapability();
  const [mode, setMode] = useState<"auto" | "2d" | "3d">("auto");
  const can = !!cap?.webgl && !cap.light;
  const use3d = can && mode !== "2d";
  return (
    <div>
      {can && (
        <div role="group" aria-label="Map view" className="mb-2 inline-flex overflow-hidden rounded-lg border border-white/25 text-xs font-semibold">
          {(["3d", "2d"] as const).map((m) => (<button key={m} type="button" aria-pressed={(use3d ? "3d" : "2d") === m} onClick={() => setMode(m)} className={`px-3 py-1 ${(use3d ? "3d" : "2d") === m ? "bg-white text-dye-900" : "text-white hover:bg-white/10"}`}>{m.toUpperCase()}</button>))}
        </div>
      )}
      {use3d && cap ? (
        <div className="relative h-[430px] sm:h-[540px]" style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(47,211,143,.14), transparent 65%)" }}>
          <HomeMap3D rings={rings} pillars={pillars} reduced={cap.reduced} />
          <ul className="pointer-events-none absolute left-1 top-1 space-y-1 text-[11px] text-white/85" aria-label="Largest clusters">
            {[...pillars].sort((a, b) => b.n - a.n).slice(0, 4).map((p) => (<li key={p.district} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-300" aria-hidden />{p.district} <strong>{p.n}</strong></li>))}
          </ul>
          <p className="pointer-events-none absolute right-2 top-1 text-[11px] text-white/60">Tower height = number of factories (fictional demo data)</p>
        </div>
      ) : children}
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
