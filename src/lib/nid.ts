/** National ID / birth-registration helpers. Pure functions, no I/O. The full number is never stored in the demo or shown in lists. */
export const NID_LENGTHS = [10, 13, 17] as const;
export const cleanNid = (s: string) => s.replace(/[\s-]/g, "");
export function validateNid(raw: string): string | null {
  const s = cleanNid(raw);
  if (!/^\d+$/.test(s)) return "Digits only";
  if (!(NID_LENGTHS as readonly number[]).includes(s.length)) return "NID or birth registration number must have 10, 13 or 17 digits";
  return null;
}
/** Shows only the last 4 digits. */
export const maskNid = (last4?: string) => (last4 ? `•••• •••• ${last4}` : "Not recorded");
export const nidLast4 = (raw: string) => cleanNid(raw).slice(-4);
