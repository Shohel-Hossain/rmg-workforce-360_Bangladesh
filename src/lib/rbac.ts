import type { RoleCode } from "./types";

export const ROLE_LABELS: Record<RoleCode, string> = {
  super_admin: "Super Administrator",
  government_admin: "Government Administrator",
  bgmea_admin: "BGMEA Administrator (proposed portal)",
  bkmea_admin: "BKMEA Administrator (proposed portal)",
  dife_officer: "DIFE Authorized Officer (proposed portal)",
  factory_owner: "Factory Owner",
  factory_hr_manager: "Factory HR Manager",
  factory_hr_executive: "Factory HR Executive",
  worker: "Worker",
  auditor: "Auditor",
  researcher: "Researcher / Analyst",
};

export type Permission =
  | "workers:read:any" | "workers:read:factory" | "workers:read:self" | "workers:pii:view"
  | "workers:create" | "workers:update" | "workers:verify" | "workers:export"
  | "factories:read" | "factories:manage" | "factories:approve"
  | "employment:read:factory" | "employment:write:factory" | "employment:read:self"
  | "separation:read:factory" | "separation:write:factory" | "separation:settlement:view"
  | "verification:request" | "verification:decide"
  | "grievance:submit" | "grievance:review" | "grievance:read:self"
  | "changes:request" | "changes:approve"
  | "analytics:aggregate" | "analytics:factory"
  | "reports:national" | "reports:factory" | "reports:worker_history"
  | "incidents:read:any" | "incidents:read:factory" | "incidents:report" | "incidents:review" | "incidents:reply" | "map:view" | "map:aggregate"
  | "audit:read" | "users:manage" | "roles:manage" | "settings:manage" | "stakeholder:portal";

const ALL_ADMIN: Permission[] = [
  "workers:read:any", "workers:pii:view", "workers:create", "workers:update", "workers:verify", "workers:export",
  "factories:read", "factories:manage", "factories:approve", "employment:read:factory", "separation:read:factory",
  "separation:settlement:view", "verification:decide", "grievance:review", "changes:approve",
  "analytics:aggregate", "reports:national", "reports:worker_history", "stakeholder:portal",
];

export const ROLE_PERMISSIONS: Record<RoleCode, Permission[]> = {
  super_admin: [...ALL_ADMIN, "audit:read", "users:manage", "roles:manage", "settings:manage", "incidents:read:any", "incidents:report", "incidents:review", "map:view"],
  government_admin: [...ALL_ADMIN.filter((p) => p !== "workers:verify" && p !== "factories:manage"), "audit:read", "incidents:read:any", "incidents:review", "map:view"],
  bgmea_admin: ["factories:read", "analytics:aggregate", "reports:national", "verification:decide", "stakeholder:portal", "incidents:read:any", "map:view"],
  bkmea_admin: ["factories:read", "analytics:aggregate", "reports:national", "verification:decide", "stakeholder:portal", "incidents:read:any", "map:view"],
  dife_officer: ["factories:read", "analytics:aggregate", "reports:national", "grievance:review", "stakeholder:portal", "incidents:read:any", "incidents:report", "incidents:review", "map:view"],
  factory_owner: ["workers:read:factory", "workers:export", "employment:read:factory", "separation:read:factory", "factories:read", "analytics:factory", "reports:factory", "separation:settlement:view", "incidents:read:factory", "incidents:reply"],
  factory_hr_manager: [
    "workers:read:factory", "workers:create", "workers:update", "workers:export", "employment:read:factory", "employment:write:factory",
    "separation:read:factory", "separation:write:factory", "separation:settlement:view", "verification:request",
    "analytics:factory", "reports:factory", "factories:read", "incidents:read:factory", "incidents:report", "incidents:reply",
  ],
  factory_hr_executive: [
    "workers:read:factory", "workers:create", "employment:read:factory", "employment:write:factory",
    "separation:read:factory", "separation:write:factory", "verification:request", "analytics:factory", "factories:read", "incidents:read:factory", "incidents:report",
  ],
  worker: ["workers:read:self", "employment:read:self", "grievance:submit", "grievance:read:self", "changes:request", "reports:worker_history"],
  auditor: ["audit:read", "analytics:aggregate", "factories:read", "incidents:read:any", "map:view"],
  researcher: ["analytics:aggregate", "map:aggregate"],
};

export function can(role: RoleCode, perm: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(perm) ?? false;
}
export function assertCan(role: RoleCode, perm: Permission): void {
  if (!can(role, perm)) throw new ForbiddenError(`Role ${role} lacks ${perm}`);
}
export class ForbiddenError extends Error {
  constructor(msg = "Forbidden") { super(msg); this.name = "ForbiddenError"; }
}

/** Which portal sections each role may open (used by nav and route guard). */
export type Section =
  | "dashboard" | "workers" | "worker-register" | "factories" | "factory-dashboard" | "employment" | "separations"
  | "self-service" | "grievances" | "verification" | "analytics" | "reports" | "stakeholders" | "admin-users"
  | "admin-roles" | "admin-factories" | "audit" | "map" | "incidents" | "notifications" | "settings" | "privacy" | "help";

const COMMON: Section[] = ["notifications", "settings", "privacy", "help"];
export const ROLE_SECTIONS: Record<RoleCode, Section[]> = {
  super_admin: ["dashboard", "map", "incidents", "workers", "worker-register", "factories", "employment", "separations", "grievances", "verification", "analytics", "reports", "stakeholders", "admin-users", "admin-roles", "admin-factories", "audit", ...COMMON],
  government_admin: ["dashboard", "map", "incidents", "workers", "factories", "admin-factories", "employment", "separations", "grievances", "verification", "analytics", "reports", "stakeholders", "audit", ...COMMON],
  bgmea_admin: ["dashboard", "map", "incidents", "factories", "analytics", "reports", "verification", "stakeholders", ...COMMON],
  bkmea_admin: ["dashboard", "map", "incidents", "factories", "analytics", "reports", "verification", "stakeholders", ...COMMON],
  dife_officer: ["dashboard", "map", "incidents", "factories", "grievances", "analytics", "reports", "stakeholders", ...COMMON],
  factory_owner: ["dashboard", "factory-dashboard", "factories", "incidents", "workers", "employment", "separations", "analytics", "reports", ...COMMON],
  factory_hr_manager: ["dashboard", "factory-dashboard", "factories", "incidents", "workers", "worker-register", "employment", "separations", "verification", "analytics", "reports", ...COMMON],
  factory_hr_executive: ["dashboard", "factory-dashboard", "factories", "incidents", "workers", "worker-register", "employment", "separations", "verification", ...COMMON],
  worker: ["self-service", "grievances", ...COMMON],
  auditor: ["dashboard", "map", "incidents", "analytics", "audit", "factories", ...COMMON],
  researcher: ["analytics", "map", ...COMMON],
};
export function canOpen(role: RoleCode, s: Section) { return ROLE_SECTIONS[role].includes(s); }
export const HOME_FOR_ROLE = (r: RoleCode) => (r === "worker" ? "/portal" : r === "researcher" ? "/analytics" : "/dashboard");
