"use client";
import { useActionState, startTransition, type FormEvent } from "react";
import { Field, Notice } from "@/components/ui";
import { addFactoryAction, importFactoriesAction, importWorkersAction, type FormState } from "@/app/actions";
import { DISTRICTS } from "@/lib/geo";

const submit = (action: (fd: FormData) => void) => (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); };
const err = (s: FormState, k: string) => s?.errors?.[k]?.[0];
function Msg({ s }: { s: FormState }) { return s?.message ? <div role="status" aria-live="polite"><Notice tone={s.ok ? "info" : "warn"}><span style={{ whiteSpace: "pre-line" }}>{s.message}</span></Notice></div> : null; }

export function AddFactoryForm({ canManage }: { canManage: boolean }) {
  const [s, action, pending] = useActionState(addFactoryAction, undefined);
  return (
    <form onSubmit={submit(action)} className="card grid gap-3 p-4 md:grid-cols-3">
      <Field label="Factory name" error={err(s, "name")}><input name="name" required className="input" /></Field>
      <Field label="District" error={err(s, "district")}><select name="district" required className="input" defaultValue="">{[<option key="" value="" disabled>Select…</option>, ...DISTRICTS.map((d) => <option key={d}>{d}</option>)]}</select></Field>
      <Field label="Type"><select name="type" className="input" defaultValue="Mixed">{["Woven", "Knit", "Sweater", "Denim", "Mixed"].map((t) => <option key={t}>{t}</option>)}</select></Field>
      <Field label="Association (self-declared)"><select name="membership" className="input" defaultValue="None"><option>None</option><option>BGMEA</option><option>BKMEA</option></select></Field>
      <Field label="Declared workers" error={err(s, "declaredWorkers")}><input name="declaredWorkers" type="number" min={1} defaultValue={500} className="input" /></Field>
      <div className="flex items-end"><button className="btn btn-primary" disabled={pending || !canManage}>{pending ? "Saving…" : "Add factory"}</button></div>
      <div className="md:col-span-3"><p className="text-xs" style={{ color: "var(--muted)" }}>New factories start as <strong>pending</strong>. Association membership is never marked verified automatically. The map position is placed near the district centre until a surveyed location is entered.</p><Msg s={s} /></div>
    </form>
  );
}

export function ImportForm({ kind }: { kind: "factories" | "workers" }) {
  const [s, action, pending] = useActionState(kind === "factories" ? importFactoriesAction : importWorkersAction, undefined);
  const sample = kind === "factories" ? "name,district,type,membership,declaredWorkers\nExample Knitwear Ltd,Gazipur,Knit,BKMEA,1200" : "name,dob,phone,district,department,designation,experienceYears,gender\nRehana Akter,1996-04-12,01712345678,Gazipur,Sewing,Operator,4,female";
  return (
    <form onSubmit={submit(action)} className="space-y-2">
      <label className="block text-sm font-semibold" htmlFor={`csv-${kind}`}>Paste CSV (header row first, up to 500 rows)</label>
      <textarea id={`csv-${kind}`} name="csv" rows={5} className="input font-mono text-xs" defaultValue={sample} spellCheck={false} />
      {kind === "workers" && <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent" className="mt-1" /><span>I confirm each worker was told what is recorded, why and who can see it, and consented. Possible duplicates are skipped, never merged.</span></label>}
      <div className="flex items-center gap-2"><button className="btn btn-primary" disabled={pending}>{pending ? "Importing…" : `Import ${kind}`}</button></div>
      <Msg s={s} />
    </form>
  );
}
