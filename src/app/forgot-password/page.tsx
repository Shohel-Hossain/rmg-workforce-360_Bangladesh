import Link from "next/link";
import { APP_MODE } from "@/lib/session";
import { Notice } from "@/components/ui";
export const metadata = { title: "Forgot password" };
export default function Forgot() {
  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <h1 className="text-2xl font-bold">Reset your password</h1>
      <div className="mt-4"><Notice tone="warn">{APP_MODE === "demo"
        ? "Password reset is unavailable in demo mode because demo accounts have no passwords."
        : "Password reset emails are sent by Supabase Auth. Configure the SMTP provider in your Supabase project (see docs/SUPABASE_SETUP.md). Until then no email will be sent."}</Notice></div>
      <p className="mt-4 text-sm"><Link href="/login" className="text-brand-700 underline">Back to sign in</Link></p>
    </main>
  );
}
