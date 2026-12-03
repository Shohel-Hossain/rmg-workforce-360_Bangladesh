import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { tx } from "@/lib/i18n-ui";

describe("screen translation", () => {
  it("translates known text and falls back to English for unknown text", () => {
    expect(tx("bn", "Worker Registry")).toBe("শ্রমিক নিবন্ধন"); expect(tx("en", "Worker Registry")).toBe("Worker Registry"); expect(tx("bn", "Some new string")).toBe("Some new string");
  });
  it("every form label and section heading has a Bangla translation", () => {
    const src = readFileSync("src/components/forms.tsx", "utf8");
    const keys = [...src.matchAll(/label="([^"]+)"/g)].map((m) => m[1]).concat([...src.matchAll(/<H>([^<]+)<\/H>/g)].map((m) => m[1]));
    const missing = keys.filter((k) => tx("bn", k) === k);
    expect(missing).toEqual([]);
  });
  it("Bangla strings contain Bangla script", () => { expect(/[ঀ-৿]/.test(tx("bn", "Live safety feed"))).toBe(true); });

  it("every fixed page title, description, stat label, table header and empty message in the app has a Bangla translation", () => {
    const files: string[] = []; const walk = (d: string) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith(".tsx") && files.push(p); }); walk("src/app");
    const keys = new Set<string>();
    for (const f of files) { const src = readFileSync(f, "utf8");
      for (const re of [/PageHeader title="([^"]+)"/g, /PageHeader title="[^"]+" desc="([^"]+)"/g, /<Stat label="([^"]+)"/g, /<Th>([^<{]+)<\/Th>/g, /<Empty title="([^"]+)"/g, /<Empty title="[^"]+" desc="([^"]+)"/g]) for (const m of src.matchAll(re)) keys.add(m[1]); }
    const missing = [...keys].filter((k) => tx("bn", k) === k);
    expect(missing).toEqual([]);
  });
});
