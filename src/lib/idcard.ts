import type { Worker, Factory } from "./types";
/** Card accent per factory, from a fixed brand-safe palette, so each factory's cards look different. */
const ACCENTS = ["#18264A", "#0B7F56", "#C8372D", "#6B4FB5", "#1F6F8B", "#A85F00"] as const;
export const accentFor = (factoryId: string) => ACCENTS[[...factoryId].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % ACCENTS.length];
export type CardStatus = "valid" | "expired" | "previous_employer" | "none";
/** Card status on a given day. A card from a factory that no longer employs the worker is not valid. */
export function cardStatus(w: Pick<Worker, "idCard" | "currentFactoryId">, today = new Date().toISOString().slice(0, 10)): CardStatus {
  if (!w.idCard) return "none";
  if (w.currentFactoryId !== w.idCard.factoryId) return "previous_employer";
  return w.idCard.expiresOn < today ? "expired" : "valid";
}
export const monogram = (f: Pick<Factory, "name">) => f.name.split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join("").toUpperCase();
export const fmtDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
