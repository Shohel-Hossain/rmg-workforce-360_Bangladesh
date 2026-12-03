import type { IncidentKind, IncidentStatus, Severity, IncidentSource } from "@/lib/types";
import { INCIDENT_CLASS } from "@/lib/types";
import { Flame, Zap, Cog, FlaskConical, Building2, DoorClosed, Users, ClipboardX, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { T } from "@/components/lang-context";

export const KIND_LABEL: Record<IncidentKind, string> = { fire: "Fire", structural: "Structural", machinery: "Machinery", chemical: "Chemical", electrical: "Electrical", blocked_exit: "Blocked exit", overcrowding: "Overcrowding", compliance_violation: "Compliance report" };
const KIND_ICON: Record<IncidentKind, LucideIcon> = { fire: Flame, structural: Building2, machinery: Cog, chemical: FlaskConical, electrical: Zap, blocked_exit: DoorClosed, overcrowding: Users, compliance_violation: ClipboardX };
export const CLASS_LABEL = { incident: "Incident", hazard: "Hazard", violation: "Compliance report" } as const;
export const SOURCE_LABEL: Record<IncidentSource, string> = { factory_self_report: "Factory self-report", inspection: "Inspection", worker_report: "Worker report (anonymous)" };
const SEV: Record<Severity, { label: string; cls: string }> = {
  near_miss: { label: "Near miss", cls: "bg-orange-100 text-orange-900" }, minor: { label: "Minor", cls: "bg-red-100 text-red-900" },
  serious: { label: "Serious", cls: "bg-madder-500 text-white" }, critical: { label: "Critical", cls: "bg-[#7E1A14] text-white" },
};
const STATUS: Record<IncidentStatus, { label: string; cls: string }> = {
  reported: { label: "Reported · not verified", cls: "bg-slate-200 text-slate-900" }, under_review: { label: "Under review", cls: "bg-amber-100 text-amber-900" },
  verified: { label: "Verified", cls: "bg-emerald-100 text-emerald-900" }, closed: { label: "Closed", cls: "bg-sky-100 text-sky-900" }, disputed: { label: "Disputed by factory", cls: "bg-orange-100 text-orange-900 ring-1 ring-orange-400" },
};
export function SeverityBadge({ s }: { s: Severity }) { return <span className={cn("inline-block rounded-full px-2 py-0.5 text-xs font-semibold", SEV[s].cls)}><T>{SEV[s].label}</T></span>; }
export function IncStatusBadge({ s }: { s: IncidentStatus }) { return <span className={cn("inline-block rounded-full px-2 py-0.5 text-xs font-semibold", STATUS[s].cls)}><T>{STATUS[s].label}</T></span>; }
export function KindChip({ k }: { k: IncidentKind }) { const I = KIND_ICON[k]; return <span className="inline-flex items-center gap-1.5 text-sm font-semibold"><I size={15} aria-hidden /><T>{KIND_LABEL[k]}</T><span className="text-xs font-normal" style={{ color: "var(--muted)" }}>({CLASS_LABEL[INCIDENT_CLASS[k]]})</span></span>; }
