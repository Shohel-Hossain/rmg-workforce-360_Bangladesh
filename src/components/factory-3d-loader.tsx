"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import type { Model3D } from "./factory-3d";
const Factory3D = dynamic(() => import("./factory-3d").then((m) => m.Factory3D), { ssr: false, loading: () => <Loading /> });
const Garment3D = dynamic(() => import("./factory-3d").then((m) => m.Garment3D), { ssr: false, loading: () => <Loading /> });
function Loading() { return <div role="status" className="grid h-[420px] place-items-center rounded-xl border text-sm" style={{ borderColor: "var(--border)", color: "var(--muted)" }}>Loading 3D view…</div>; }
export function Viewer3D({ model }: { model: Model3D }) {
  const [tab, setTab] = useState<"factory" | "garment">("factory");
  return (
    <div>
      <div role="tablist" aria-label="3D views" className="mb-3 inline-flex overflow-hidden rounded-lg border" style={{ borderColor: "var(--border)" }}>
        {(["factory", "garment"] as const).map((t) => (<button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`px-4 py-1.5 text-sm font-semibold ${tab === t ? "bg-dye-800 text-white" : "bg-[var(--surface)]"}`}>{t === "factory" ? "Factory building" : "Sample garment"}</button>))}
      </div>
      {tab === "factory" ? <Factory3D model={model} /> : <Garment3D />}
    </div>
  );
}
