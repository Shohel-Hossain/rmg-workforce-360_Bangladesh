"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { APP_MODE, COOKIE, getActor } from "@/lib/session";
import { ROLE_LABELS, HOME_FOR_ROLE } from "@/lib/rbac";
import { rateLimit } from "@/lib/ratelimit";
import { demoRoleAllowed } from "@/lib/demo-config";
import type { RoleCode } from "@/lib/types";
import * as store from "@/lib/store";
import { ForbiddenError } from "@/lib/rbac";
import { validateUpload } from "@/lib/validation";

export type FormState = { ok?: boolean; workerId?: string; message?: string; errors?: Record<string, string[] | undefined>; duplicates?: { id: string; name: string; district: string; score: number; reasons: string[] }[] } | undefined;

export async function demoLogin(formData: FormData) {
  if (APP_MODE !== "demo") redirect("/login?error=disabled");
  const ip = (await headers()).get("x-forwarded-for") ?? "local";
  if (!rateLimit(`login:${ip}`, 30)) redirect("/login?error=rate");
  const role = String(formData.get("role")) as RoleCode;
  if (!(role in ROLE_LABELS) || !demoRoleAllowed(role)) redirect("/login?error=role");
  (await cookies()).set(COOKIE, role, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 8 });
  redirect(HOME_FOR_ROLE(role));
}
export async function logout() { (await cookies()).delete(COOKIE); redirect("/"); }
export async function setLang(formData: FormData) {
  (await cookies()).set("lang", formData.get("lang") === "bn" ? "bn" : "en", { path: "/", maxAge: 31536000, sameSite: "lax" });
  revalidatePath("/", "layout");
}
async function actor() { const a = await getActor(); if (!a) redirect("/login"); return a; }
async function safe<T>(fn: () => T | Promise<T>): Promise<T | { forbidden: true }> {
  try { return await fn(); } catch (e) { if (e instanceof ForbiddenError) return { forbidden: true }; throw e; }
}
const FORBID: FormState = { ok: false, message: "You do not have permission to do that." };
const obj = (fd: FormData) => Object.fromEntries(fd.entries());

export async function registerWorkerAction(_: FormState, fd: FormData): Promise<FormState> {
  const a = await actor();
  // Files are validated here and then discarded: in demo mode no image is stored on the server. Production stores them in the private bucket.
  const docErr: Record<string, string[]> = {}; const has: Record<string, boolean> = {};
  for (const k of ["nidFront", "nidBack"] as const) {
    const f = fd.get(k);
    if (f instanceof File && f.size > 0) { const e = validateUpload({ type: f.type, size: f.size, name: f.name }); if (e) docErr[k] = [e]; else has[k] = true; }
  }
  if (Object.keys(docErr).length) return { ok: false, errors: docErr, message: "Please fix the highlighted fields." };
  const plain = Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string"));
  const raw = { ...plain, hasPhoto: fd.get("hasPhoto") === "1" || undefined, hasNidFront: has.nidFront === true, hasNidBack: has.nidBack === true, consent: fd.get("consent") === "on", confirmNotDuplicate: fd.get("confirmNotDuplicate") === "on" };
  const r = await safe(() => store.registerWorker(a, raw)); if ("forbidden" in r) return FORBID;
  if (r.ok) { revalidatePath("/workers"); return { ok: true, message: `Registered ${r.worker.id}. Verification is pending.`, workerId: r.worker.id }; }
  if ("duplicates" in r && r.duplicates) return { ok: false, message: "Possible duplicate record(s) found. Review before continuing.", duplicates: r.duplicates.map((d) => ({ id: d.worker.id, name: d.worker.name, district: d.worker.district, score: d.score, reasons: d.reasons })) };
  return { ok: false, errors: "errors" in r ? r.errors : undefined, message: "Please fix the highlighted fields." };
}
export async function updateWorkerProfileAction(_: FormState, fd: FormData): Promise<FormState> {
  const a = await actor(); const id = String(fd.get("workerId") ?? "");
  const docErr: Record<string, string[]> = {}; const has: Record<string, boolean> = {};
  for (const k of ["nidFront", "nidBack"] as const) {
    const f = fd.get(k);
    if (f instanceof File && f.size > 0) { const e = validateUpload({ type: f.type, size: f.size, name: f.name }); if (e) docErr[k] = [e]; else has[k] = true; }
  }
  if (Object.keys(docErr).length) return { ok: false, errors: docErr, message: "Please fix the highlighted fields." };
  const plain = Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string"));
  const raw = { ...plain, hasPhoto: fd.get("hasPhoto") === "1" || undefined, hasNidFront: has.nidFront === true, hasNidBack: has.nidBack === true };
  const r = await safe(() => store.updateWorkerProfile(a, id, raw)); if ("forbidden" in r) return FORBID;
  if (r.ok) { revalidatePath(`/workers/${id}`); revalidatePath("/workers"); revalidatePath("/factory-dashboard"); return { ok: true, workerId: id, message: "Profile updated." }; }
  return { ok: false, errors: r.errors, message: "Please fix the highlighted fields." };
}
export async function issueIdCardAction(_: FormState, fd: FormData): Promise<FormState> {
  const a = await actor(); const id = String(fd.get("workerId") ?? "");
  const r = await safe(() => store.issueIdCard(a, obj(fd))); if ("forbidden" in r) return FORBID;
  if (r.ok) { revalidatePath(`/workers/${id}/card`); revalidatePath(`/workers/${id}`); return { ok: true, workerId: id, message: "ID card issued in your factory's name." }; }
  return { ok: false, errors: r.errors, message: Object.values(r.errors ?? {}).flat()[0] ?? "Invalid input" };
}
export async function recordEventAction(_: FormState, fd: FormData): Promise<FormState> {
  const a = await actor(); const r = await safe(() => store.recordEvent(a, obj(fd))); if ("forbidden" in r) return FORBID;
  if (r.ok) { revalidatePath("/employment"); return { ok: true, message: `Event ${r.event.id} recorded as pending. The worker has been notified and may dispute it.` }; }
  return { ok: false, errors: r.errors, message: Object.values(r.errors ?? {}).flat()[0] ?? "Invalid input" };
}
export async function replyEventAction(_: FormState, fd: FormData): Promise<FormState> {
  const a = await actor(); const r = await safe(() => store.replyToEvent(a, obj(fd))); if ("forbidden" in r) return FORBID;
  if (r.ok) { revalidatePath("/portal"); revalidatePath(`/workers/${a.workerId}`); return { ok: true, message: "Your reply was added to the record." }; }
  return { ok: false, errors: r.errors, message: Object.values(r.errors ?? {}).flat()[0] ?? "Invalid input" };
}
export async function grievanceAction(_: FormState, fd: FormData): Promise<FormState> {
  const a = await actor(); const r = await safe(() => store.submitGrievance(a, obj(fd))); if ("forbidden" in r) return FORBID;
  if (r.ok) { revalidatePath("/grievances"); return { ok: true, message: `Ticket ${r.id} submitted.` }; }
  return { ok: false, errors: r.errors, message: "Please fix the highlighted fields." };
}
export async function changeRequestAction(_: FormState, fd: FormData): Promise<FormState> {
  const a = await actor(); const r = await safe(() => store.requestChange(a, obj(fd))); if ("forbidden" in r) return FORBID;
  if (r.ok) { revalidatePath("/portal"); return { ok: true, message: "Correction request submitted for review." }; }
  return { ok: false, errors: r.errors, message: "Please fix the highlighted fields." };
}
export async function verificationRequestAction(_: FormState, fd: FormData): Promise<FormState> {
  const a = await actor(); const r = await safe(() => store.requestVerification(a, String(fd.get("workerId") ?? ""))); if ("forbidden" in r) return FORBID;
  revalidatePath("/verification"); return r.ok ? { ok: true, message: "Request sent. History is released only after the worker consents." } : { ok: false, message: r.error };
}
// single-button actions (form action receives FormData)
export async function disputeAction(fd: FormData) { const a = await actor(); await safe(() => store.disputeEvent(a, String(fd.get("id")))); revalidatePath("/portal"); }
export async function consentAction(fd: FormData) { const a = await actor(); await safe(() => store.giveConsent(a, String(fd.get("id")), fd.get("allow") === "1")); revalidatePath("/portal"); }
export async function appealAction(fd: FormData) { const a = await actor(); await safe(() => store.appealGrievance(a, String(fd.get("id")))); revalidatePath("/grievances"); }
export async function grievanceStatusAction(fd: FormData) { const a = await actor(); await safe(() => store.updateGrievance(a, String(fd.get("id")), String(fd.get("status")) as never, String(fd.get("note") ?? ""))); revalidatePath("/grievances"); }
export async function decideChangeAction(fd: FormData) { const a = await actor(); await safe(() => store.decideChange(a, String(fd.get("id")), fd.get("approve") === "1")); revalidatePath("/admin/corrections"); revalidatePath("/verification"); }
export async function verifyWorkerAction(fd: FormData) { const a = await actor(); await safe(() => store.verifyWorker(a, String(fd.get("id")))); revalidatePath("/workers"); revalidatePath("/verification"); }
export async function markReadAction() { const a = await actor(); void a; store.ds().notifications.forEach((n) => (n.read = true)); revalidatePath("/notifications"); }
export async function resetDemoAction() { const a = await actor(); if (a.role !== "super_admin" || APP_MODE !== "demo") return; store.resetDemo(); revalidatePath("/", "layout"); }

export async function reportIncidentAction(_: FormState, fd: FormData): Promise<FormState> {
  const a = await actor(); const r = await safe(() => store.reportIncident(a, obj(fd))); if ("forbidden" in r) return FORBID;
  if (r.ok) { revalidatePath("/incidents"); revalidatePath("/map"); return { ok: true, message: `${r.incident.id} recorded as Reported. It is not treated as verified until reviewed.` }; }
  return { ok: false, errors: r.errors, message: "Please fix the highlighted fields." };
}
export async function replyIncidentAction(fd: FormData) { const a = await actor(); await safe(() => store.replyIncident(a, obj(fd))); revalidatePath("/incidents"); }
export async function reviewIncidentAction(fd: FormData) { const a = await actor(); await safe(() => store.reviewIncident(a, String(fd.get("id")), String(fd.get("status")) as never)); revalidatePath("/incidents"); revalidatePath("/map"); }

// ---- admin: factories and bulk import ----
import * as admin from "@/lib/admin-store";
const report = (r: admin.ImportReport): FormState => {
  if (!r.ok) return { ok: false, message: r.message };
  const lines = r.skipped.slice(0, 8).map((s) => `Row ${s.row}: ${s.reason}`);
  if (r.skipped.length > 8) lines.push(`…and ${r.skipped.length - 8} more skipped rows`);
  return { ok: r.added > 0 || r.skipped.length === 0, message: `${r.added} added, ${r.skipped.length} skipped.${lines.length ? "\n" + lines.join("\n") : ""}` };
};
export async function addFactoryAction(_: FormState, fd: FormData): Promise<FormState> {
  const a = await actor(); const r = await safe(() => admin.addFactory(a, obj(fd))); if ("forbidden" in r) return FORBID;
  if (r.ok) { revalidatePath("/admin/factories"); revalidatePath("/factories"); revalidatePath("/map"); return { ok: true, message: `Added ${r.factory.name} (${r.factory.id}). It starts as pending approval.` }; }
  return { ok: false, errors: r.errors, message: "Please fix the highlighted fields." };
}
export async function importFactoriesAction(_: FormState, fd: FormData): Promise<FormState> {
  const a = await actor(); const r = await safe(() => admin.importFactories(a, String(fd.get("csv") ?? ""))); if ("forbidden" in r) return FORBID;
  revalidatePath("/admin/factories"); revalidatePath("/factories"); revalidatePath("/map"); return report(r);
}
export async function importWorkersAction(_: FormState, fd: FormData): Promise<FormState> {
  const a = await actor(); const r = await safe(() => admin.importWorkers(a, String(fd.get("csv") ?? ""), fd.get("consent") === "on")); if ("forbidden" in r) return FORBID;
  revalidatePath("/workers"); return report(r);
}
export async function factoryActiveAction(fd: FormData) { const a = await actor(); await safe(() => admin.setFactoryActive(a, String(fd.get("id")), fd.get("active") === "1")); revalidatePath("/admin/factories"); revalidatePath("/factories"); revalidatePath("/map"); }
export async function factoryApproveAction(fd: FormData) { const a = await actor(); await safe(() => admin.approveFactory(a, String(fd.get("id")))); revalidatePath("/admin/factories"); revalidatePath("/factories"); }
