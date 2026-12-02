/** Minimal RFC-4180 style CSV parser (quotes, escaped quotes, CRLF). Returns objects keyed by lower-cased header. */
export function parseCsv(text: string, maxRows = 500): { rows: Record<string, string>[]; error?: string } {
  const out: string[][] = []; let row: string[] = []; let cur = ""; let q = false;
  const t = text.replace(/^﻿/, "");
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && t[i + 1] === "\n") i++; row.push(cur); cur = ""; if (row.some((x) => x.trim() !== "")) out.push(row); row = []; }
    else cur += c;
  }
  row.push(cur); if (row.some((x) => x.trim() !== "")) out.push(row);
  if (q) return { rows: [], error: "Unclosed quote in CSV" };
  if (out.length < 2) return { rows: [], error: "Add a header row and at least one data row" };
  if (out.length - 1 > maxRows) return { rows: [], error: `Too many rows (maximum ${maxRows} per import)` };
  const head = out[0].map((h) => h.trim().toLowerCase());
  return { rows: out.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? "").trim()]))) };
}
