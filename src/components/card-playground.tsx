"use client";
import { useState } from "react";
import { RotateCw } from "lucide-react";
import { CardFront, CardBack } from "./id-card";
import { accentFor } from "@/lib/idcard";
import type { Worker, Factory } from "@/lib/types";

const FACTORIES = [
  { id: "F-210", name: "Shapla Knit Wear Ltd.", district: "Gazipur", division: "Dhaka", address: "Plot 12, Demo Industrial Area" },
  { id: "F-214", name: "Karnaphuli Apparels", district: "Chattogram", division: "Chattogram", address: "Block C, Demo EPZ Road" },
  { id: "F-221", name: "Padma Denim Mills", district: "Narayanganj", division: "Dhaka", address: "Demo Mill Road, Fatullah" },
] as const;
const WORKER = { id: "WR-100777", code: "WR-100777", name: "Nasrin Akter", nameBn: "নাসরিন আক্তার", gender: "female", designation: "Sewing Machine Operator", department: "Sewing", bloodGroup: "B+", emergencyName: "Demo Contact", emergencyRelation: "Spouse", emergencyPhone: "+8801100000000" } as unknown as Worker;

/** One fictional worker, three fictional factories: each factory prints the card in its own name and colour. Click the card to turn it. */
export function CardPlayground({ qr }: { qr: string }) {
  const [i, setI] = useState(0); const [back, setBack] = useState(false);
  const f = FACTORIES[i] as unknown as Factory;
  const w = { ...WORKER, idCard: { factoryId: f.id, serial: `FC-${1010 + i * 4}-100777-001`, issuedOn: "2026-03-01", expiresOn: "2027-02-28" } } as Worker;
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <h2 className="font-display text-4xl font-extrabold leading-tight text-[var(--text)] sm:text-5xl">Every factory prints its own ID</h2>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed" style={{ color: "var(--muted)" }}>Same worker, same record. Each employer issues the card in its own name, with the photo, designation, blood group and an expiry date. Move to a new factory and the old card stops being valid.</p>
        <div role="radiogroup" aria-label="Choose a factory" className="mt-6 flex flex-col gap-2">
          {FACTORIES.map((x, n) => (
            <button key={x.id} type="button" role="radio" aria-checked={i === n} onClick={() => setI(n)} className="flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition" style={{ borderColor: i === n ? accentFor(x.id) : "var(--border-strong)", background: "var(--surface)" }}>
              <span aria-hidden className="h-4 w-4 rounded-full" style={{ background: accentFor(x.id) }} />
              <span className="min-w-0"><span className="block truncate text-sm font-bold text-[var(--text)]">{x.name}</span><span className="block text-xs" style={{ color: "var(--muted)" }}>{x.district}</span></span>
            </button>))}
        </div>
        <p className="mt-4 text-xs" style={{ color: "var(--muted)" }}>Fictional worker and factories. Not a government ID.</p>
      </div>
      <div className="mx-auto w-full max-w-[26rem] [perspective:1400px]">
        <button type="button" onClick={() => setBack((b) => !b)} aria-label={back ? "Show the front of the card" : "Turn the card over"} className="group relative block w-full text-left">
          <div className="relative aspect-[1.586/1] w-full transition-transform duration-700 motion-reduce:transition-none [transform-style:preserve-3d]" style={{ transform: back ? "rotateY(180deg)" : "rotateY(0)" }}>
            <div className="absolute inset-0 [backface-visibility:hidden]"><CardFront w={w} f={f} status="valid" /></div>
            <div className="absolute inset-0 [backface-visibility:hidden]" style={{ transform: "rotateY(180deg)" }}><CardBack w={w} f={f} qr={qr} status="valid" /></div>
          </div>
          <span className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-[var(--text)]"><RotateCw size={16} aria-hidden className="transition group-hover:rotate-90" />{back ? "Show front" : "Turn the card"}</span>
        </button>
      </div>
    </div>
  );
}
