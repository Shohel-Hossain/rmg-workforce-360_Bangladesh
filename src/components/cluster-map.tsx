"use client";
import { useMemo, useRef, useState, useEffect } from "react";
import Link from "next/link";
import { clusterPoints } from "@/lib/cluster";
import type { MapPoint } from "@/lib/mapdata";
import type { IncidentKind, Severity } from "@/lib/types";
import { Minus, Plus, Maximize2, Flame, Factory } from "lucide-react";

const SEV_ORDER: Severity[] = ["near_miss", "minor", "serious", "critical"];
const SEV_COLOR: Record<Severity, string> = { near_miss: "#F5B7AE", minor: "#E8786C", serious: "#C8372D", critical: "#7E1A14" };
const SEV_LABEL: Record<Severity, string> = { near_miss: "Near miss", minor: "Minor", serious: "Serious", critical: "Critical" };
const KIND_LABEL: Record<IncidentKind, string> = { fire: "Fire", structural: "Structural", machinery: "Machinery", chemical: "Chemical", electrical: "Electrical", blocked_exit: "Blocked exit", overcrowding: "Overcrowding", compliance_violation: "Compliance report" };
const W = 640, H = 780;

export interface MapProps { outline: string; points: MapPoint[]; labels: { name: string; x: number; y: number }[]; mode: "factories" | "aggregate"; compact?: boolean }

export function ClusterMap({ outline, points, labels, mode, compact = false }: MapProps) {
  const [layer, setLayer] = useState<"factories" | "incidents">("factories");
  const [kind, setKind] = useState<"all" | IncidentKind>("all");
  const [year, setYear] = useState<"all" | number>("all");
  const [minSev, setMinSev] = useState<Severity>("near_miss");
  const [t, setT] = useState({ k: 1, x: 0, y: 0 });
  const [selected, setSelected] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean; captured: boolean } | null>(null);

  const filt = (p: MapPoint) => p.incidents.filter((i) => (kind === "all" || i.kind === kind) && (year === "all" || i.year === year) && SEV_ORDER.indexOf(i.severity) >= SEV_ORDER.indexOf(minSev));
  const years = useMemo(() => Array.from(new Set(points.flatMap((p) => p.incidents.map((i) => i.year)))).sort(), [points]);
  const live = useMemo(() => points.map((p) => ({ ...p, inc: filt(p) })).filter((p) => (layer === "incidents" ? p.inc.length > 0 : true)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [points, layer, kind, year, minSev]);
  const clusters = useMemo(() => clusterPoints(live, compact ? 26 : 30 / t.k), [live, t.k, compact]);

  // Ctrl/⌘ + wheel zooms (plain wheel keeps scrolling the page). Non-passive listener so we can preventDefault.
  useEffect(() => {
    const el = svgRef.current; if (!el || compact) return;
    const h = (e: WheelEvent) => { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); zoom(e.deltaY < 0 ? 1.25 : 0.8); };
    el.addEventListener("wheel", h, { passive: false }); return () => el.removeEventListener("wheel", h);
  });
  const zoom = (f: number) => setT((c) => { const k = Math.min(10, Math.max(1, c.k * f)); const cx = W / 2, cy = H / 2; return { k, x: cx - ((cx - c.x) / c.k) * k, y: cy - ((cy - c.y) / c.k) * k }; });
  const focus = (x: number, y: number) => setT(() => { const k = 4; return { k, x: W / 2 - x * k, y: H / 2 - y * k }; });

  const sel = clusters.find((c) => c.key === selected) ?? null;
  const total = (c: (typeof clusters)[number]) => (layer === "factories" ? c.items.reduce((s, p) => s + p.factories, 0) : c.items.reduce((s, p) => s + p.inc.length, 0));
  const maxSev = (c: (typeof clusters)[number]) => c.items.flatMap((p) => p.inc).reduce<Severity>((m, i) => (SEV_ORDER.indexOf(i.severity) > SEV_ORDER.indexOf(m) ? i.severity : m), "near_miss");
  const sumFactories = live.reduce((s, p) => s + p.factories, 0), sumInc = live.reduce((s, p) => s + p.inc.length, 0);

  return (
    <div className={compact ? "" : "grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]"}>
      <div className="relative">
        {!compact && (
          <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
            <div role="group" aria-label="Map layer" className="inline-flex overflow-hidden rounded-lg border" style={{ borderColor: "var(--border)" }}>
              <button type="button" aria-pressed={layer === "factories"} onClick={() => { setLayer("factories"); setSelected(null); }} className={`flex items-center gap-1.5 px-3 py-1.5 font-semibold ${layer === "factories" ? "bg-dye-800 text-white" : "bg-[var(--surface)]"}`}><Factory size={15} aria-hidden />Factories</button>
              <button type="button" aria-pressed={layer === "incidents"} onClick={() => { setLayer("incidents"); setSelected(null); }} className={`flex items-center gap-1.5 px-3 py-1.5 font-semibold ${layer === "incidents" ? "bg-madder-500 text-white" : "bg-[var(--surface)]"}`}><Flame size={15} aria-hidden />Safety incidents</button>
            </div>
            <select aria-label="Incident type" value={kind} onChange={(e) => setKind(e.target.value as "all" | IncidentKind)} className="input w-auto"><option value="all">All types</option>{Object.entries(KIND_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <select aria-label="Year" value={String(year)} onChange={(e) => setYear(e.target.value === "all" ? "all" : Number(e.target.value))} className="input w-auto"><option value="all">All years</option>{years.map((y) => <option key={y}>{y}</option>)}</select>
            <select aria-label="Minimum severity" value={minSev} onChange={(e) => setMinSev(e.target.value as Severity)} className="input w-auto">{SEV_ORDER.map((s) => <option key={s} value={s}>{SEV_LABEL[s]} and above</option>)}</select>
          </div>
        )}
        <div className="relative overflow-hidden rounded-xl border" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
          <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Map of Bangladesh with garment factory clusters" className={`block w-full touch-none select-none ${compact ? "max-h-[560px]" : "max-h-[78vh]"}`} style={{ cursor: compact ? "default" : drag.current ? "grabbing" : "grab" }}
            onPointerDown={(e) => { if (compact) return; drag.current = { x: e.clientX, y: e.clientY, moved: false, captured: false }; }}
            onPointerMove={(e) => { const d = drag.current; if (!d || compact) return; const r = e.currentTarget.getBoundingClientRect(); const s = W / r.width; const dx = (e.clientX - d.x) * s, dy = (e.clientY - d.y) * s; if (!d.moved && Math.abs(dx) + Math.abs(dy) > 3) { d.moved = true; /* capture only once a real drag starts, so plain clicks still reach the bubbles */ if (!d.captured) { e.currentTarget.setPointerCapture(e.pointerId); d.captured = true; } } if (!d.moved) return; d.x = e.clientX; d.y = e.clientY; setT((c) => ({ ...c, x: c.x + dx, y: c.y + dy })); }}
            onPointerUp={() => { const d = drag.current; if (d?.moved) setTimeout(() => { drag.current = null; }, 0); else drag.current = null; }}>
            <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="var(--border)" strokeWidth="1" /></pattern></defs>
            <rect width={W} height={H} fill="url(#hatch)" opacity="0.5" />
            <g transform={`translate(${t.x} ${t.y}) scale(${t.k})`}>
              <path d={outline} fill="var(--bg)" stroke="var(--border-strong)" strokeWidth={1.4 / t.k} strokeLinejoin="round" strokeDasharray={`${6 / t.k} ${4 / t.k}`} />
              {t.k >= 2.2 && !compact && labels.map((l) => <text key={l.name} x={l.x} y={l.y} fontSize={9 / t.k} textAnchor="middle" fill="var(--muted)" style={{ pointerEvents: "none" }}>{l.name}</text>)}
              {clusters.map((c, idx) => {
                const v = total(c); if (v === 0) return null;
                const r = (compact ? 8 + Math.sqrt(v) * 2.4 : 8 + Math.sqrt(v) * 2.6) / (compact ? 1 : t.k);
                const fill = layer === "factories" ? "#2A3F78" : SEV_COLOR[maxSev(c)];
                const isSel = c.key === selected;
                return (
                  <g key={c.key} transform={`translate(${c.x} ${c.y})`} role={compact ? undefined : "button"} tabIndex={compact ? -1 : 0} aria-label={`${v} ${layer === "factories" ? "factories" : "incidents"}${c.items.length === 1 ? ` — ${c.items[0].label}` : ""}`}
                    style={compact ? undefined : { cursor: "pointer" }}
                    onClick={(e) => { e.stopPropagation(); if (drag.current?.moved || compact) return; setSelected(c.key); }}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelected(c.key); } }}>
                    {/* The entry animation lives on an inner group so it cannot override the outer SVG translate. */}
                    <g style={compact ? { animation: `pop .6s ${(idx % 24) * 60}ms both`, transformBox: "fill-box", transformOrigin: "center" } : undefined}>
                      <circle r={r * 1.35} fill={fill} opacity={0.18} />
                      <circle r={r} fill={fill} stroke={isSel ? "#E7A117" : "var(--surface)"} strokeWidth={(isSel ? 3 : 1.5) / (compact ? 1 : t.k)} />
                      {(v > 1 || layer === "incidents") && r * t.k > 9 && <text textAnchor="middle" dy="0.34em" fontSize={11 / (compact ? 1 : t.k)} fontWeight={700} fill={layer === "factories" || maxSev(c) === "serious" || maxSev(c) === "critical" ? "#fff" : "#4a1410"} style={{ pointerEvents: "none" }}>{v}</text>}
                    </g>
                  </g>
                );
              })}
            </g>
          </svg>
          {!compact && (
            <div className="absolute right-3 top-3 flex flex-col gap-1">
              <button type="button" className="btn !p-2" aria-label="Zoom in" onClick={() => zoom(1.5)}><Plus size={16} /></button>
              <button type="button" className="btn !p-2" aria-label="Zoom out" onClick={() => zoom(1 / 1.5)}><Minus size={16} /></button>
              <button type="button" className="btn !p-2" aria-label="Reset view" onClick={() => { setT({ k: 1, x: 0, y: 0 }); setSelected(null); }}><Maximize2 size={16} /></button>
            </div>
          )}
          {!compact && <div className="pointer-events-none absolute bottom-2 left-3 text-[11px]" style={{ color: "var(--muted)" }}>Drag to pan · Ctrl/⌘ + scroll or +/− to zoom · Bay of Bengal to the south</div>}
        </div>
        {!compact && (
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs" style={{ color: "var(--muted)" }}>
            {layer === "factories" ? <span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-full bg-dye-600" />Cluster of factories (number inside)</span> : SEV_ORDER.map((s) => <span key={s} className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-full" style={{ background: SEV_COLOR[s] }} />{SEV_LABEL[s]}</span>)}
            <span>{layer === "factories" ? `${sumFactories} factories shown` : `${sumInc} incidents shown (colour = most severe in cluster)`}</span>
          </div>
        )}
      </div>

      {!compact && (
        <aside aria-live="polite" className="card self-start p-4">
          {!sel ? (
            <div className="text-sm" style={{ color: "var(--muted)" }}><p className="font-semibold" style={{ color: "var(--text)" }}>Select a cluster</p><p className="mt-1">{mode === "aggregate" ? "You are viewing district-level aggregates. Factory names and exact locations are not shown for your role. Groups under 5 are hidden." : "Click a bubble to see the factories inside it, then open a factory profile or its 3D model."}</p></div>
          ) : (
            <div className="text-sm">
              <div className="flex items-start justify-between gap-2"><h2 className="text-lg font-bold">{sel.items.length === 1 ? sel.items[0].label : `${sel.items.length} locations`}</h2>
                <button type="button" className="btn !px-2 !py-1 text-xs" onClick={() => focus(sel.x, sel.y)}>Zoom here</button></div>
              <dl className="mt-2 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-[var(--bg)] p-2"><dt className="text-[11px]" style={{ color: "var(--muted)" }}>Factories</dt><dd className="text-xl font-bold tabular-nums">{sel.items.reduce((s, p) => s + p.factories, 0)}</dd></div>
                <div className="rounded-lg bg-[var(--bg)] p-2"><dt className="text-[11px]" style={{ color: "var(--muted)" }}>Declared workers</dt><dd className="text-xl font-bold tabular-nums">{sel.items.reduce((s, p) => s + p.workers, 0).toLocaleString()}</dd></div>
                <div className="rounded-lg bg-[var(--bg)] p-2"><dt className="text-[11px]" style={{ color: "var(--muted)" }}>Incidents</dt><dd className="text-xl font-bold tabular-nums">{sel.items.reduce((s, p) => s + p.inc.length, 0)}</dd></div>
              </dl>
              {mode === "factories" ? (
                <ul className="mt-3 max-h-80 space-y-2 overflow-y-auto">
                  {sel.items.slice(0, 40).map((p) => (
                    <li key={p.id} className="rounded-lg border p-2" style={{ borderColor: "var(--border)" }}>
                      <div className="font-semibold">{p.label}</div><div className="text-xs" style={{ color: "var(--muted)" }}>{p.district} · {p.workers.toLocaleString()} workers (declared) · {p.inc.length} incident(s)</div>
                      <div className="mt-1 flex gap-3 text-xs font-semibold"><Link className="text-brand-700 underline" href={`/factories/${p.id}`}>Profile</Link><Link className="text-brand-700 underline" href={`/factories/${p.id}/3d`}>3D view</Link><Link className="text-brand-700 underline" href={`/incidents?factory=${p.id}`}>Incidents</Link></div>
                    </li>))}
                </ul>
              ) : <p className="mt-3 text-xs" style={{ color: "var(--muted)" }}>{sel.items.map((p) => p.district).join(", ")} — aggregated for your role.</p>}
              {sel.items.some((p) => p.inc.length > 0) && (
                <div className="mt-3"><div className="text-xs font-semibold">Incident types here</div>
                  <ul className="mt-1 flex flex-wrap gap-1">{Object.entries(sel.items.flatMap((p) => p.inc).reduce<Record<string, number>>((m, i) => ((m[i.kind] = (m[i.kind] ?? 0) + 1), m), {})).map(([k, n]) => <li key={k} className="rounded-full bg-[var(--bg)] px-2 py-0.5 text-xs">{KIND_LABEL[k as IncidentKind]} · {n}</li>)}</ul></div>)}
            </div>
          )}
        </aside>
      )}
    </div>
  );
}
