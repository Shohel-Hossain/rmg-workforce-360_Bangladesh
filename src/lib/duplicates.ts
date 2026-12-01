import type { Worker } from "./types";

export function normalizeName(s: string) { return s.toLowerCase().replace(/[^a-zঀ-৿ ]/g, "").replace(/\s+/g, " ").trim(); }
export function normalizePhone(s: string) { const d = s.replace(/\D/g, ""); return d.startsWith("880") ? d.slice(3) : d.replace(/^0/, ""); }

export function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
export function nameSimilarity(a: string, b: string) {
  const x = normalizeName(a), y = normalizeName(b);
  if (!x || !y) return 0;
  return 1 - levenshtein(x, y) / Math.max(x.length, y.length);
}

export interface DuplicateCandidate { worker: Worker; score: number; reasons: string[] }
export interface DuplicateQuery { name: string; dob: string; phone?: string; district?: string }

/** Flags possible duplicates for human review. It never merges or rejects automatically. */
export function findDuplicates(q: DuplicateQuery, existing: Worker[], threshold = 0.6): DuplicateCandidate[] {
  const out: DuplicateCandidate[] = [];
  for (const w of existing) {
    let score = 0; const reasons: string[] = [];
    const sim = nameSimilarity(q.name, w.name);
    if (sim >= 0.8) { score += 0.4 * sim; reasons.push(`Similar name (${Math.round(sim * 100)}%)`); }
    if (q.dob && q.dob === w.dob) { score += 0.3; reasons.push("Same date of birth"); }
    if (q.phone && normalizePhone(q.phone) === normalizePhone(w.phone) && normalizePhone(q.phone).length >= 8) { score += 0.4; reasons.push("Same contact number"); }
    if (q.district && q.district === w.district && reasons.length) { score += 0.05; reasons.push("Same district"); }
    if (score >= threshold) out.push({ worker: w, score: Math.min(1, Number(score.toFixed(2))), reasons });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 5);
}
