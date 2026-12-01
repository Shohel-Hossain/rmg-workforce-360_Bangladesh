import { demoLogin } from "../actions";
import { APP_MODE } from "@/lib/session";
import { ROLE_LABELS } from "@/lib/rbac";
import { demoRoleAllowed } from "@/lib/demo-config";
import { DemoBanner, Notice } from "@/components/ui";
import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Sign in" };

const ERR: Record<string, string> = { disabled: "Demo login is disabled in production mode.", rate: "Too many attempts. Try again in a minute.", role: "Unknown role." };
export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div>
      {APP_MODE === "demo" && <DemoBanner />}
      <main className="mx-auto max-w-lg px-4 py-12">
        <Link href="/" className="text-sm text-brand-700">← RMG WORKFORCE 360</Link>
        <h1 className="mt-3 text-2xl font-bold">Sign in</h1>
        {error && <div className="mt-3"><Notice tone="warn">{ERR[error] ?? "Sign-in failed."}</Notice></div>}
        {APP_MODE === "demo" ? (
          <form action={demoLogin} className="card mt-4 space-y-4 p-5">
            <Notice>Demo mode: choose a role to explore. No password is needed and no real data or database is used.</Notice>
            <label className="block text-sm font-medium">View as role
              <select name="role" className="input mt-1" defaultValue="factory_hr_manager">
                {Object.entries(ROLE_LABELS).filter(([k]) => demoRoleAllowed(k)).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <button className="btn btn-primary w-full justify-center" type="submit">Enter demo</button>
          </form>
        ) : (
          <div className="card mt-4 p-5 text-sm">
            <p>Production sign-in uses Supabase Auth (email + password with MFA recommended). Configure it as described in <code>docs/SUPABASE_SETUP.md</code>.</p>
          </div>
        )}
        <p className="mt-4 text-sm"><Link href="/forgot-password" className="text-brand-700 underline">Forgot password?</Link></p>
      </main>
    </div>
  );
}
