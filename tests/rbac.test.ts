import { describe, it, expect } from "vitest";
import { can, ROLE_SECTIONS, ROLE_PERMISSIONS, canOpen } from "@/lib/rbac";
import type { RoleCode } from "@/lib/types";

describe("role permissions", () => {
  it("researchers only get aggregate analytics", () => {
    expect(ROLE_PERMISSIONS.researcher.sort()).toEqual(["analytics:aggregate", "map:aggregate"]);
    expect(can("researcher", "incidents:read:any")).toBe(false);
    expect(can("researcher", "map:view")).toBe(false);
    expect(can("researcher", "workers:read:any")).toBe(false);
    expect(can("researcher", "workers:export")).toBe(false);
  });
  it("workers cannot read other workers or manage users", () => {
    expect(can("worker", "workers:read:any")).toBe(false);
    expect(can("worker", "users:manage")).toBe(false);
    expect(can("worker", "changes:request")).toBe(true);
  });
  it("only super admin manages users/roles/settings", () => {
    for (const r of Object.keys(ROLE_PERMISSIONS) as RoleCode[]) {
      expect(can(r, "users:manage")).toBe(r === "super_admin");
      expect(can(r, "settings:manage")).toBe(r === "super_admin");
    }
  });
  it("stakeholder orgs cannot read individual workers", () => {
    for (const r of ["bgmea_admin", "bkmea_admin", "dife_officer"] as RoleCode[]) {
      expect(can(r, "workers:read:any")).toBe(false);
      expect(can(r, "workers:pii:view")).toBe(false);
    }
  });
  it("route sections respect roles", () => {
    expect(canOpen("worker", "admin-users")).toBe(false);
    expect(canOpen("researcher", "workers")).toBe(false);
    expect(canOpen("super_admin", "admin-roles")).toBe(true);
    expect(canOpen("factory_hr_executive", "reports")).toBe(false);
  });
  it("factory HR executive cannot export or see settlements", () => {
    expect(can("factory_hr_executive", "workers:export")).toBe(false);
    expect(can("factory_hr_executive", "separation:settlement:view")).toBe(false);
  });
});

import { demoRoleAllowed } from "@/lib/demo-config";
describe("demo admin gating", () => {
  it("hides admin roles unless explicitly enabled", () => {
    expect(demoRoleAllowed("super_admin", {})).toBe(false);
    expect(demoRoleAllowed("government_admin", {})).toBe(false);
    expect(demoRoleAllowed("super_admin", { DEMO_ALLOW_ADMIN: "true" })).toBe(true);
    expect(demoRoleAllowed("worker", {})).toBe(true);
    expect(demoRoleAllowed("factory_hr_manager", {})).toBe(true);
  });
});
