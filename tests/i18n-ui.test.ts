import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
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
});
