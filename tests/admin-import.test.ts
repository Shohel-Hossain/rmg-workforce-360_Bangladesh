import { describe, it, expect, beforeEach } from "vitest";
import { parseCsv } from "@/lib/csv-parse";
import { addFactory, importFactories, importWorkers, approveFactory } from "@/lib/admin-store";
import { ds, resetDemo } from "@/lib/store";
import { ForbiddenError, canOpen } from "@/lib/rbac";
import type { Actor } from "@/lib/access";

const sa: Actor = { role: "super_admin", name: "sa" };
const gov: Actor = { role: "government_admin", name: "gov" };
const hr: Actor = { role: "factory_hr_manager", factoryId: "F-200", name: "hr" };
beforeEach(() => resetDemo());

describe("csv parser", () => {
  it("handles quotes, commas, CRLF and BOM", () => {
    const r = parseCsv('﻿name,district\r\n"Acme, Ltd",Gazipur\r\n"Say ""hi""",Dhaka\r\n');
    expect(r.rows).toEqual([{ name: "Acme, Ltd", district: "Gazipur" }, { name: 'Say "hi"', district: "Dhaka" }]);
  });
  it("rejects empty, unclosed and oversized input", () => {
    expect(parseCsv("name").error).toBeTruthy();
    expect(parseCsv('a,b\n"x,y').error).toMatch(/quote/i);
    expect(parseCsv("a\n" + "1\n".repeat(501)).error).toMatch(/Too many/);
  });
});
describe("admin factories", () => {
  it("adds a pending factory inside the district area", () => {
    const n = ds().factories.length;
    const r = addFactory(sa, { name: "Test Knit Ltd", district: "Gazipur", type: "Knit", membership: "None", declaredWorkers: 300 });
    expect(r.ok).toBe(true); expect(ds().factories.length).toBe(n + 1);
    if (r.ok) { expect(r.factory.verification).toBe("pending"); expect(r.factory.membershipVerified).toBe(false); expect(Math.abs(r.factory.lat - 24.0)).toBeLessThan(0.2); }
  });
  it("rejects invalid data and non-admins", () => {
    const bad = addFactory(sa, { name: "x", district: "Nowhere", type: "Knit", declaredWorkers: 0 });
    expect(bad.ok).toBe(false);
    expect(() => addFactory(hr, { name: "Abc Ltd", district: "Dhaka", type: "Knit", declaredWorkers: 10 })).toThrow(ForbiddenError);
    expect(() => addFactory(gov, { name: "Abc Ltd", district: "Dhaka", type: "Knit", declaredWorkers: 10 })).toThrow(ForbiddenError);
  });
  it("government admin can approve but not add", () => {
    const r = addFactory(sa, { name: "Approve Me Ltd", district: "Dhaka", type: "Woven", declaredWorkers: 50 });
    if (!r.ok) throw new Error("add failed");
    approveFactory(gov, r.factory.id); expect(r.factory.verification).toBe("verified");
    expect(canOpen("government_admin", "admin-factories")).toBe(true); expect(canOpen("factory_owner", "admin-factories")).toBe(false);
  });
  it("factory import reports bad and duplicate rows", () => {
    const csv = "name,district,type,membership,declaredWorkers\nCsv One Ltd,Dhaka,Knit,None,100\nCsv One Ltd,Dhaka,Knit,None,100\nBad Row,Atlantis,Knit,None,5";
    const r = importFactories(sa, csv);
    expect(r.added).toBe(1); expect(r.skipped.map((s) => s.row)).toEqual([3, 4]);
  });
});
describe("worker import", () => {
  const csv = "name,dob,phone,district,department,designation,experienceYears,gender\nImport Person,1995-05-05,01711122233,Gazipur,Sewing,Operator,3,female\nToo Young,2015-01-01,01711122244,Gazipur,Sewing,Operator,0,male";
  it("requires the consent attestation", () => { expect(importWorkers(sa, csv, false).ok).toBe(false); });
  it("imports valid rows, skips invalid, and skips duplicates instead of merging", () => {
    const r = importWorkers(sa, csv, true); expect(r.added).toBe(1); expect(r.skipped).toHaveLength(1);
    const again = importWorkers(sa, csv, true); expect(again.added).toBe(0); expect(again.skipped[0].reason).toMatch(/duplicate/i);
  });
  it("is denied to roles that cannot register workers", () => { expect(() => importWorkers({ role: "auditor" }, csv, true)).toThrow(ForbiddenError); });
});
