import Link from "next/link";
export const metadata = { title: "Privacy & Data Policy" };
const S: [string, string[]][] = [
  ["Status of this document", ["This is a DRAFT policy written for legal review in Bangladesh. It is not legal advice and has not been approved by any authority. Before any production use it must be reviewed against applicable law, including the Bangladesh Labour Act 2006 and its rules, and the data-protection legislation in force at that time."]],
  ["What is collected (data minimisation)", ["Only what is needed to keep an accurate employment record: identity details, contact, district, skills, designation, employment events and separation categories.", "National ID numbers and biometric data are not collected and are never used as identifiers. Worker IDs are random-sequence references (WR-######).", "Address, date of birth and contact number are restricted fields visible only to the worker and authorised administrators (factory HR sees the contact and date of birth of its own workers only)."]],
  ["Consent and purpose", ["A worker must be informed of what is recorded, why, and who can see it, and must consent at registration. Employment history is released to another factory only after the worker consents to that specific verification request.", "Data is used for employment verification and aggregated workforce statistics. It is not used for blacklisting, scoring or ranking workers."]],
  ["Separation records", ["Separations are recorded as neutral facts in categories (resignation, retrenchment, termination, contract expiration, factory closure, mutual separation, other). No category implies misconduct.", "Another factory can see separation category and the previous factory's comment only after the worker consents to a verification request. Internal notes are never shared. The worker can read, reply to and dispute any record; while a record is disputed its comment is hidden from other factories and it is never presented as verified fact. There is no blacklist or score."]],
  ["Access control", ["Role-based access is enforced on the server and in database Row Level Security. Factories can access only their own authorised records. Researchers see only aggregated statistics with groups smaller than 5 suppressed. All access to sensitive records is written to an append-only audit log."]],
  ["Your rights", ["Workers can view their record, request corrections, dispute employment records, submit grievances, appeal decisions, and request a copy of their data. Requests are answered within a target period set by the operating authority (to be defined in legal review)."]],
  ["Retention", ["Draft retention periods (to be confirmed by counsel): audit logs 7 years; closed grievances 5 years; inactive worker profiles 10 years, after which data is anonymised or deleted. Soft deletion is used so records can be restored during the legal retention period."]],
  ["Security and backup", ["Encrypted transport and storage, private document storage, rate limiting, upload validation and secret management. Backup and recovery are described in the production readiness checklist."]],
  ["Institutional status", ["This platform is a proposal. BGMEA, BKMEA, DIFE and government bodies have not endorsed, approved, partnered with or integrated with it unless documented written authorisation is published here."]],
];
export default function Privacy() {
  return (<main className="mx-auto max-w-3xl px-4 py-10">
    <Link href="/" className="text-sm text-brand-700">← Home</Link>
    <h1 className="mt-3 text-3xl font-bold">Privacy &amp; Data Policy (draft for legal review)</h1>
    {S.map(([h, ps]) => (<section key={h} className="mt-6"><h2 className="text-lg font-semibold">{h}</h2>{ps.map((p) => <p key={p} className="mt-2 text-sm leading-relaxed">{p}</p>)}</section>))}
  </main>);
}
