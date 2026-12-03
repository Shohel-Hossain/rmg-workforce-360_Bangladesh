"use client";
import { useActionState, startTransition, useEffect, useRef, type FormEvent } from "react";
import { Field as UiField, Notice } from "@/components/ui";
import { useTx } from "@/components/lang-context";
import type { ReactNode } from "react";
import { registerWorkerAction, updateWorkerProfileAction, issueIdCardAction, recordEventAction, grievanceAction, changeRequestAction, verificationRequestAction, reportIncidentAction, type FormState } from "@/app/actions";
import { DISTRICTS } from "@/lib/geo";
import { ImagePick } from "@/components/image-pick";
import { photoKey } from "@/components/worker-photo";
function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) { const t = useTx(); return <UiField label={t(label)} error={error}>{children}</UiField>; }

function Msg({ s }: { s: FormState }) {
  if (!s?.message) return null;
  return <div role="status" aria-live="polite"><Notice tone={s.ok ? "info" : "warn"}>{s.message}{!s.ok && s.errors ? <ul className="mt-1 list-disc pl-5">{Object.entries(s.errors).map(([k, v]) => <li key={k}>{k}: {v?.[0]}</li>)}</ul> : null}</Notice></div>;
}
/** Submits via a transition so React 19 does NOT reset the fields after the action (keeps user input on validation errors). */
const submit = (action: (fd: FormData) => void) => (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); };
const err = (s: FormState, k: string) => s?.errors?.[k]?.[0];

export function RegisterWorkerForm({ departments }: { departments: string[] }) {
  const [s, action, pending] = useActionState(registerWorkerAction, undefined);
  const photo = useRef<string | null>(null);
  useEffect(() => { if (s?.ok && s.workerId && photo.current) { try { sessionStorage.setItem(photoKey(s.workerId), photo.current); } catch { /* storage blocked */ } } }, [s]);
  const H = ({ children }: { children: string }) => { const t = useTx(); return <h3 className="md:col-span-2 border-b pt-2 font-display text-base font-extrabold" style={{ borderColor: "var(--border)" }}>{t(children)}</h3>; };
  return (
    <form onSubmit={submit(action)} className="card grid gap-4 p-5 md:grid-cols-2" noValidate>
      <H>Identity</H>
      <Field label="Full name" error={err(s, "name")}><input name="name" required className="input" autoComplete="off" /></Field>
      <Field label="Name in Bangla (optional)"><input name="nameBn" lang="bn" className="input" /></Field>
      <Field label="Date of birth" error={err(s, "dob")}><input name="dob" type="date" required className="input" /></Field>
      <Field label="Gender (optional, access-controlled)"><select name="gender" className="input" defaultValue=""><option value="">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option></select></Field>
      <Field label="Mobile number" error={err(s, "phone")}><input name="phone" inputMode="tel" placeholder="01XXXXXXXXX" required className="input" /></Field>
      <Field label="District" error={err(s, "district")}><select name="district" required className="input" defaultValue="">{[<option key="" value="" disabled>Select…</option>, ...DISTRICTS.map((d) => <option key={d}>{d}</option>)]}</select></Field>
      <Field label="Department" error={err(s, "department")}><select name="department" required className="input" defaultValue="">{[<option key="" value="" disabled>Select…</option>, ...departments.map((d) => <option key={d}>{d}</option>)]}</select></Field>
      <Field label="Designation" error={err(s, "designation")}><input name="designation" required className="input" /></Field>
      <Field label="Industry experience (years)" error={err(s, "experienceYears")}><input name="experienceYears" type="number" min={0} max={50} defaultValue={0} className="input" /></Field>
      <Field label="NID or birth registration number (10, 13 or 17 digits)" error={err(s, "nid")}><input name="nid" inputMode="numeric" autoComplete="off" className="input" placeholder="Only the last 4 digits are kept on screen" /></Field>
      <Field label="Education"><select name="education" className="input" defaultValue="None recorded">{["None recorded", "Primary", "Class 8", "SSC", "HSC", "Diploma", "Degree"].map((x) => <option key={x}>{x}</option>)}</select></Field>
      <Field label="Father's name"><input name="fatherName" className="input" /></Field>
      <Field label="Mother's name"><input name="motherName" className="input" /></Field>
      <Field label="Blood group (optional, printed on the ID card)"><select name="bloodGroup" className="input" defaultValue=""><option value="">Not recorded</option>{["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((x) => <option key={x}>{x}</option>)}</select></Field>
      <H>Address</H>
      <div className="md:col-span-2"><Field label="Present address (house, village or area)" error={err(s, "address")}><input name="address" className="input" /></Field></div>
      <Field label="Upazila / thana"><input name="upazila" className="input" /></Field>
      <Field label="Permanent address"><input name="permanentAddress" className="input" /></Field>
      <H>Emergency contact and pay</H>
      <Field label="Emergency contact name"><input name="emergencyName" className="input" /></Field>
      <Field label="Relation"><input name="emergencyRelation" className="input" placeholder="Spouse, parent, sibling…" /></Field>
      <Field label="Emergency contact mobile" error={err(s, "emergencyPhone")}><input name="emergencyPhone" inputMode="tel" className="input" /></Field>
      <Field label="How wages are paid (no account numbers are collected here)"><select name="wageMethod" className="input" defaultValue=""><option value="">Not recorded</option><option value="cash">Cash</option><option value="bank">Bank</option><option value="mobile_banking">Mobile banking</option></select></Field>
      <H>Photo and documents</H>
      <ImagePick kind="photo" name="photo" label="Profile photo (square crop)" onPhoto={(u) => { photo.current = u; }} />
      <div className="space-y-3"><ImagePick kind="doc" name="nidFront" label="NID card, front" error={err(s, "nidFront")} /><ImagePick kind="doc" name="nidBack" label="NID card, back" error={err(s, "nidBack")} /></div>
      <p className="md:col-span-2 text-xs" style={{ color: "var(--muted)" }}>Demo mode: nothing you add here is stored on the server. The photo stays in this browser only and the NID images are checked, then discarded; only a yes/no that they were provided is kept. In a real deployment they go to a private bucket with access logging. Do not enter a real person&apos;s details in the demo.</p>
      <div className="md:col-span-2 space-y-3">
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent" className="mt-1" /> <span>The worker has been informed of what is recorded, why, who can see it, and their rights to correct or dispute it, and has given consent. See the Privacy &amp; Data Policy.</span></label>
        {err(s, "consent") && <p role="alert" className="text-xs text-red-700">{err(s, "consent")}</p>}
        {s?.duplicates && (
          <div className="rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950">
            <p className="font-semibold">Possible duplicates (for human review — nothing is merged automatically):</p>
            <ul className="mt-1 list-disc pl-5">{s.duplicates.map((d) => <li key={d.id}>{d.id} · {d.name} · {d.district} — {d.reasons.join(", ")}</li>)}</ul>
            <label className="mt-2 flex items-center gap-2"><input type="checkbox" name="confirmNotDuplicate" /> I have checked: this is a different person. Register anyway.</label>
          </div>
        )}
        <Msg s={s} />
        <button disabled={pending} className="btn btn-primary" type="submit">{pending ? "Saving…" : "Register worker"}</button>
      </div>
    </form>
  );
}

/** Completes or corrects a profile. Empty fields leave the stored value unchanged. */
export function EditProfileForm({ id, have }: { id: string; have: { photo: boolean; nidFront: boolean; nidBack: boolean; nid: boolean } }) {
  const t = useTx();
  const [s, action, pending] = useActionState(updateWorkerProfileAction, undefined);
  const photo = useRef<string | null>(null);
  useEffect(() => { if (s?.ok && photo.current) { try { sessionStorage.setItem(photoKey(id), photo.current); } catch { /* storage blocked */ } } }, [s, id]);
  return (
    <form onSubmit={submit(action)} className="mt-3 grid gap-3 text-sm" noValidate>
      <input type="hidden" name="workerId" value={id} />
      <p className="text-xs" style={{ color: "var(--muted)" }}>Fill only what you want to add or change. Empty fields keep what is already stored.</p>
      {!have.nid && <Field label="NID or birth registration number" error={err(s, "nid")}><input name="nid" inputMode="numeric" autoComplete="off" className="input" /></Field>}
      <Field label="Father's name"><input name="fatherName" className="input" /></Field>
      <Field label="Mother's name"><input name="motherName" className="input" /></Field>
      <Field label="Present address"><input name="address" className="input" /></Field>
      <Field label="Permanent address"><input name="permanentAddress" className="input" /></Field>
      <Field label="Emergency contact name"><input name="emergencyName" className="input" /></Field>
      <Field label="Relation"><input name="emergencyRelation" className="input" /></Field>
      <Field label="Emergency contact mobile" error={err(s, "emergencyPhone")}><input name="emergencyPhone" inputMode="tel" className="input" /></Field>
      <Field label="Blood group (optional, printed on the ID card)"><select name="bloodGroup" className="input" defaultValue=""><option value="">Not recorded</option>{["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((x) => <option key={x}>{x}</option>)}</select></Field>
      {!have.photo && <ImagePick kind="photo" name="photo" label="Profile photo" onPhoto={(u) => { photo.current = u; }} />}
      {!have.nidFront && <ImagePick kind="doc" name="nidFront" label="NID card, front" error={err(s, "nidFront")} />}
      {!have.nidBack && <ImagePick kind="doc" name="nidBack" label="NID card, back" error={err(s, "nidBack")} />}
      <Msg s={s} /><button disabled={pending} className="btn btn-primary" type="submit">{pending ? t("Saving…") : t("Save profile")}</button>
    </form>
  );
}

export function EventForm({ separationOnly = false }: { separationOnly?: boolean }) {
  const [s, action, pending] = useActionState(recordEventAction, undefined);
  const all = [["new_joining", "New joining"], ["probation", "Probation"], ["permanent", "Permanent employment"], ["department_transfer", "Department transfer"], ["designation_change", "Designation change"], ["salary_update", "Salary structure update"], ["resignation", "Resignation (voluntary)"], ["termination", "Termination"], ["retrenchment", "Retrenchment"], ["factory_closure", "Factory closure"], ["contract_expiration", "Contract expiration"], ["re_employment", "Re-employment"]];
  const sep = ["resignation", "termination", "retrenchment", "factory_closure", "contract_expiration"];
  const opts = separationOnly ? all.filter(([k]) => sep.includes(k)) : all;
  return (
    <form onSubmit={submit(action)} className="card grid gap-4 p-5 md:grid-cols-3">
      <Field label="Worker ID" error={err(s, "workerId")}><input name="workerId" placeholder="WR-100123" required className="input" pattern="WR-\d{5,}" /></Field>
      <Field label="Event type" error={err(s, "type")}><select name="type" className="input" required>{opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
      <Field label="Effective date" error={err(s, "date")}><input type="date" name="date" required className="input" /></Field>
      <div className="md:col-span-3"><Field label="Factual note (internal, no characterisation of conduct)"><textarea name="note" maxLength={1000} rows={2} className="input" /></Field></div>
      {separationOnly && <div className="md:col-span-3"><Field label="Factory comment on this separation (the worker can read, reply to and dispute it)" error={err(s, "factoryComment")}><textarea name="factoryComment" maxLength={500} rows={3} className="input" placeholder="State facts only: dates, notice, settlement status. Do not describe character." /></Field><p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>Another factory sees this only if the worker consents to a verification request. If the worker disputes it, the comment is hidden from other factories until reviewed.</p></div>}
      <div className="md:col-span-3 space-y-2">
        <p className="text-xs" style={{ color: "var(--muted)" }}>Records start as <strong>Pending</strong>. The worker is notified and can acknowledge or dispute. A separation is never automatically treated as misconduct.</p>
        <Msg s={s} /><button disabled={pending} className="btn btn-primary">{pending ? "Submitting…" : "Submit event"}</button>
      </div>
    </form>
  );
}

export function GrievanceForm() {
  const [s, action, pending] = useActionState(grievanceAction, undefined);
  return (
    <form onSubmit={submit(action)} className="card space-y-3 p-5">
      <Field label="Category" error={err(s, "category")}><select name="category" className="input" defaultValue="incorrect_employment_info">
        <option value="incorrect_employment_info">Incorrect employment information</option><option value="salary_settlement_issue">Salary / settlement record issue</option><option value="unauthorized_profile_change">Unauthorized profile changes</option><option value="identity_mismatch">Identity mismatch</option><option value="employment_verification_issue">Employment verification issue</option><option value="other">Other</option></select></Field>
      <Field label="Describe the issue" error={err(s, "description")}><textarea name="description" rows={4} className="input" required minLength={10} maxLength={4000} /></Field>
      <p className="text-xs" style={{ color: "var(--muted)" }}>Document upload requires a configured Supabase Storage bucket; it is unavailable in demo mode.</p>
      <Msg s={s} /><button disabled={pending} className="btn btn-primary">{pending ? "Submitting…" : "Submit grievance"}</button>
    </form>
  );
}
export function ChangeRequestForm() {
  const [s, action, pending] = useActionState(changeRequestAction, undefined);
  return (
    <form onSubmit={submit(action)} className="card space-y-3 p-5">
      <Field label="Field to correct" error={err(s, "field")}><select name="field" className="input"><option value="name">Full name</option><option value="name_bn">Name in Bangla</option><option value="contact_number">Contact number</option><option value="district">District</option><option value="education">Education</option><option value="designation">Designation</option></select></Field>
      <Field label="Correct value" error={err(s, "newValue")}><input name="newValue" className="input" required maxLength={200} /></Field>
      <Msg s={s} /><button disabled={pending} className="btn btn-primary">{pending ? "Submitting…" : "Request correction"}</button>
    </form>
  );
}
export function VerificationRequestForm() {
  const [s, action, pending] = useActionState(verificationRequestAction, undefined);
  return (
    <form onSubmit={submit(action)} className="card flex flex-wrap items-end gap-3 p-4">
      <div className="min-w-48 flex-1"><Field label="Worker ID to verify"><input name="workerId" required pattern="WR-\d{5,}" placeholder="WR-100123" className="input" /></Field></div>
      <button disabled={pending} className="btn btn-primary">Request verification</button>
      <div className="w-full"><Msg s={s} /></div>
    </form>
  );
}

export function IncidentForm({ factories }: { factories?: { id: string; name: string }[] }) {
  const [s, action, pending] = useActionState(reportIncidentAction, undefined);
  return (
    <form onSubmit={submit(action)} className="card grid gap-4 p-5 md:grid-cols-3">
      {factories && <Field label="Factory" error={err(s, "factoryId")}><select name="factoryId" className="input" required defaultValue=""><option value="" disabled>Select…</option>{factories.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></Field>}
      <Field label="Type" error={err(s, "kind")}><select name="kind" className="input" defaultValue="fire"><option value="fire">Fire</option><option value="electrical">Electrical</option><option value="machinery">Machinery</option><option value="chemical">Chemical</option><option value="structural">Structural</option><option value="blocked_exit">Blocked exit (hazard)</option><option value="overcrowding">Overcrowding (hazard)</option><option value="compliance_violation">Compliance report</option></select></Field>
      <Field label="Severity" error={err(s, "severity")}><select name="severity" className="input" defaultValue="minor"><option value="near_miss">Near miss</option><option value="minor">Minor</option><option value="serious">Serious</option><option value="critical">Critical</option></select></Field>
      <Field label="Date" error={err(s, "date")}><input type="date" name="date" required className="input" /></Field>
      <Field label="Floor (0 = ground)" error={err(s, "floor")}><input type="number" name="floor" min={0} max={40} defaultValue={1} className="input" /></Field>
      <Field label="Injuries" error={err(s, "injuries")}><input type="number" name="injuries" min={0} defaultValue={0} className="input" /></Field>
      <Field label="Fatalities" error={err(s, "fatalities")}><input type="number" name="fatalities" min={0} defaultValue={0} className="input" /></Field>
      <div className="md:col-span-3"><Field label="What happened (facts only; do not name workers)" error={err(s, "summary")}><textarea name="summary" rows={3} required minLength={10} maxLength={1000} className="input" /></Field></div>
      <div className="md:col-span-3 space-y-2"><p className="text-xs" style={{ color: "var(--muted)" }}>Reports start as <strong>Reported · not verified</strong>. A reviewer verifies or closes them, and the factory can add its own response.</p><Msg s={s} /><button disabled={pending} className="btn btn-primary">{pending ? "Submitting…" : "Submit report"}</button></div>
    </form>
  );
}

export function IssueCardForm({ id, renew }: { id: string; renew: boolean }) {
  const t = useTx();
  const [s, action, pending] = useActionState(issueIdCardAction, undefined);
  return (
    <form onSubmit={submit(action)} className="card mt-4 grid gap-3 p-4 text-sm print:hidden">
      <input type="hidden" name="workerId" value={id} />
      <Field label="Valid for" error={err(s, "months")}><select name="months" className="input" defaultValue="12"><option value="6">6 months</option><option value="12">12 months</option><option value="24">24 months</option></select></Field>
      <p className="text-xs" style={{ color: "var(--muted)" }}>The card is printed in your factory&apos;s name. {renew ? "This replaces the current card." : ""} Blood group and emergency contact print only if they are on the profile.</p>
      <Msg s={s} /><button disabled={pending} className="btn btn-primary" type="submit">{pending ? t("Issuing…") : renew ? t("Issue a new card") : t("Issue ID card")}</button>
    </form>
  );
}
