import { cookies } from "next/headers";
import type { Actor } from "./access";
import type { RoleCode } from "./types";
import { ROLE_LABELS } from "./rbac";
import { demoRoleAllowed } from "./demo-config";

export const APP_MODE = process.env.NEXT_PUBLIC_APP_MODE === "production" ? "production" : "demo";
export const COOKIE = "rmg_demo_role";
export const DEMO_FACTORY = "F-200";
export const DEMO_WORKER = "WR-10021";

export async function getActor(): Promise<Actor | null> {
  if (APP_MODE === "production") {
    // Production auth is provided by Supabase (see docs/SUPABASE_SETUP.md and src/lib/supabase/server.ts).
    // Demo cookies are ignored entirely in production mode.
    return null;
  }
  const jar = await cookies();
  const role = jar.get(COOKIE)?.value as RoleCode | undefined;
  if (!role || !(role in ROLE_LABELS) || !demoRoleAllowed(role)) return null;
  const isFactory = ["factory_owner", "factory_hr_manager", "factory_hr_executive"].includes(role);
  return { role, factoryId: isFactory ? DEMO_FACTORY : null, workerId: role === "worker" ? DEMO_WORKER : null, name: `demo.${role}` };
}
