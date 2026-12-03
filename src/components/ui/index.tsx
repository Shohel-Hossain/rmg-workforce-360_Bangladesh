import { cn } from "@/lib/utils";
import type { Verification } from "@/lib/types";
import type { ReactNode } from "react";
import { DEMO_BANNER } from "@/lib/demo-data";
import { T } from "@/components/lang-context";

export function Card({ children, className }: { children: ReactNode; className?: string }) { return <div className={cn("card p-4", className)}>{children}</div>; }
export function PageHeader({ title, desc, actions }: { title: string; desc?: string; actions?: ReactNode }) {
  return (<div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-[28px] font-extrabold leading-tight"><T>{title}</T></h1>{desc && <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}><T>{desc}</T></p>}</div><div className="flex gap-2">{actions}</div></div>);
}
export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (<Card><div className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}><T>{label}</T></div><div className="mt-1 text-3xl font-bold tabular-nums">{value}</div>{hint && <div className="mt-1 text-xs" style={{ color: "var(--muted)" }}>{hint}</div>}</Card>);
}
const V: Record<Verification, { label: string; cls: string; icon: string }> = {
  verified: { label: "Verified", cls: "bg-emerald-100 text-emerald-900", icon: "✓" },
  pending: { label: "Pending", cls: "bg-amber-100 text-amber-900", icon: "…" },
  unverified: { label: "Unverified", cls: "bg-slate-200 text-slate-800", icon: "○" },
  disputed: { label: "Disputed", cls: "bg-orange-100 text-orange-900 ring-1 ring-orange-400", icon: "!" },
  rejected: { label: "Rejected", cls: "bg-red-100 text-red-900", icon: "✕" },
};
export function StatusBadge({ status }: { status: Verification }) {
  const v = V[status]; return <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold", v.cls)}><span aria-hidden>{v.icon}</span><T>{v.label}</T></span>;
}
export function Pill({ children }: { children: ReactNode }) { return <span className="inline-block rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-800">{children}</span>; }
export function Empty({ title, desc }: { title: string; desc?: string }) { return <div className="py-10 text-center"><div className="font-semibold"><T>{title}</T></div>{desc && <div className="text-sm" style={{ color: "var(--muted)" }}><T>{desc}</T></div>}</div>; }
export function DemoBanner() { return <div role="note" className="bg-turmeric-500 px-3 py-1.5 text-center text-xs font-bold text-dye-950">{DEMO_BANNER}</div>; }
export function Notice({ tone = "info", children }: { tone?: "info" | "warn"; children: ReactNode }) {
  return <div className={cn("rounded-lg border p-3 text-sm", tone === "warn" ? "border-amber-400 bg-amber-50 text-amber-950" : "border-sky-300 bg-sky-50 text-sky-950")}>{children}</div>;
}
export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return <label className="block text-sm"><span className="mb-1 block font-medium">{label}</span>{children}{error && <span role="alert" className="mt-1 block text-xs text-red-700">{error}</span>}</label>;
}
export const humanize = (s: string) => s.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

export function Th({ children }: { children: string }) { return <th><T>{children}</T></th>; }
