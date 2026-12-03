import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { requireSection } from "@/lib/guard";
import { ds } from "@/lib/store";
import { getWorker } from "@/lib/access";
import { signWorkerId } from "@/lib/qr";
import { getActor } from "@/lib/session";
import type { Section } from "@/lib/rbac";
import { headers } from "next/headers";
import { WorkerPhoto } from "@/components/worker-photo";
export const metadata = { title: "Worker ID card" };

export default async function Card({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const role = (await getActor())?.role;
  const a = await requireSection((role === "worker" ? "self-service" : "workers") as Section);
  const w = getWorker(a, ds(), id); if (!w) notFound();
  const h = await headers(); const host = h.get("host") ?? "localhost:3000"; const proto = host.startsWith("localhost") ? "http" : "https";
  const url = `${proto}://${host}/verify/${signWorkerId(w.id)}`;
  const qr = await QRCode.toDataURL(url, { margin: 1, width: 180 });
  return (
    <div className="mx-auto max-w-sm">
      <div className="card overflow-hidden" id="id-card">
        <div className="bg-brand-700 px-4 py-2 text-sm font-bold text-white">RMG WORKFORCE 360 · Worker ID</div>
        <div className="space-y-1 p-4">
          <div className="text-xs text-amber-800">DEMO — fictional person</div>
          <div className="flex items-center gap-3"><WorkerPhoto id={w.id} gender={w.gender} size={76} /><div><div className="text-xl font-bold">{w.name}</div><div lang="bn">{w.nameBn}</div></div></div>
          <div className="font-mono text-lg">{w.id}</div><div className="text-sm">{w.designation}</div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt={`QR code to verify ${w.id}`} width={180} height={180} className="mx-auto mt-3" />
          <p className="text-center text-xs" style={{ color: "var(--muted)" }}>Scan to confirm this ID is valid. Shows limited public information only.</p>
        </div>
      </div>
      <p className="mt-3 text-center text-xs" style={{ color: "var(--muted)" }}>Use your browser&apos;s Print → Save as PDF to download.</p>
    </div>
  );
}
