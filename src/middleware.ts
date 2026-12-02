import { NextResponse, type NextRequest } from "next/server";
import { canOpen, ROLE_LABELS, type Section } from "@/lib/rbac";
import type { RoleCode } from "@/lib/types";
import { demoRoleAllowed } from "@/lib/demo-config";

/**
 * First line of defence: returns real 307 redirects for unauthenticated / unauthorised page requests.
 * The server components and API routes re-check permissions independently (defence in depth).
 */
const ROUTES: [string, Section][] = [
  ["/dashboard", "dashboard"], ["/analytics", "analytics"], ["/workers/new", "worker-register"], ["/workers", "workers"],
  ["/factories", "factories"], ["/factory-dashboard", "factory-dashboard"], ["/employment", "employment"], ["/separations", "separations"],
  ["/portal", "self-service"], ["/grievances", "grievances"], ["/verification", "verification"], ["/reports", "reports"],
  ["/stakeholders", "stakeholders"], ["/admin/users", "admin-users"], ["/admin/roles", "admin-roles"], ["/admin/factories", "admin-factories"], ["/audit", "audit"],
  ["/map", "map"], ["/incidents", "incidents"], ["/notifications", "notifications"], ["/settings", "settings"],
];
export function middleware(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_APP_MODE === "production") return NextResponse.next(); // Supabase session checks run in server code
  const path = req.nextUrl.pathname;
  const hit = ROUTES.find(([p]) => path === p || path.startsWith(p + "/"));
  if (!hit) return NextResponse.next();
  const role = req.cookies.get("rmg_demo_role")?.value as RoleCode | undefined;
  if (!role || !(role in ROLE_LABELS) || !demoRoleAllowed(role)) return NextResponse.redirect(new URL("/login", req.url));
  // A worker may open only their own profile / card.
  const isWorkerPath = path.startsWith("/workers/") && path !== "/workers/new";
  if (role === "worker" && isWorkerPath) return NextResponse.next();
  if (!canOpen(role, hit[1])) return NextResponse.redirect(new URL("/forbidden", req.url));
  return NextResponse.next();
}
export const config = { matcher: ["/((?!_next|api|favicon.ico).*)"] };
