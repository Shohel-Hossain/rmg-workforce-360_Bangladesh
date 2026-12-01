import type { RoleCode } from "./types";
/** Roles that expose administrative controls. Hidden and rejected in demo unless DEMO_ALLOW_ADMIN=true (use only for private demos). */
export const DEMO_ADMIN_ROLES: RoleCode[] = ["super_admin", "government_admin"];
export function demoRoleAllowed(role: string, env: Record<string, string | undefined> = process.env): boolean {
  if (!DEMO_ADMIN_ROLES.includes(role as RoleCode)) return true;
  return env.DEMO_ALLOW_ADMIN === "true";
}
