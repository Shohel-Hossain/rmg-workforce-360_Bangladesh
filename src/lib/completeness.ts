import type { Worker } from "./types";
/** Profile completeness: a data-quality aid for HR. It is NOT a score about the worker and is never shown to other factories or used in hiring. */
export const COMPLETENESS_FIELDS: { key: string; label: string; ok: (w: Worker) => boolean }[] = [
  { key: "photo", label: "Photo", ok: (w) => !!w.docs?.photo },
  { key: "nidNumber", label: "NID / birth reg. number", ok: (w) => !!w.nidLast4 },
  { key: "nidFront", label: "NID image (front)", ok: (w) => !!w.docs?.nidFront },
  { key: "nidBack", label: "NID image (back)", ok: (w) => !!w.docs?.nidBack },
  { key: "address", label: "Present address", ok: (w) => w.address.trim().length > 5 },
  { key: "permanent", label: "Permanent address", ok: (w) => !!w.permanentAddress },
  { key: "parents", label: "Father's / mother's name", ok: (w) => !!(w.fatherName && w.motherName) },
  { key: "emergency", label: "Emergency contact", ok: (w) => !!(w.emergencyName && w.emergencyPhone) },
  { key: "education", label: "Education", ok: (w) => !!w.education && w.education !== "None recorded" },
];
export function completeness(w: Worker) {
  const missing = COMPLETENESS_FIELDS.filter((f) => !f.ok(w));
  const pct = Math.round(((COMPLETENESS_FIELDS.length - missing.length) / COMPLETENESS_FIELDS.length) * 100);
  return { pct, missing: missing.map((m) => m.label), missingKeys: missing.map((m) => m.key) };
}
