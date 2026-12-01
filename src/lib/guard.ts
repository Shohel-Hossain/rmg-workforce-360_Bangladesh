import { redirect } from "next/navigation";
import { getActor } from "./session";
import { canOpen, type Section } from "./rbac";
import type { Actor } from "./access";

/** Server-side route guard: redirects unauthenticated users to /login and unauthorised roles to /forbidden. */
export async function requireSection(section: Section): Promise<Actor> {
  const a = await getActor();
  if (!a) redirect("/login");
  if (!canOpen(a.role, section)) redirect("/forbidden");
  return a;
}
