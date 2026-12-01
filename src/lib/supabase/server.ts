import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** Server-side Supabase client using the ANON key + the user's session, so RLS applies. */
export async function supabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase is not configured. See docs/SUPABASE_SETUP.md");
  const jar = await cookies();
  return createServerClient(url, key, {
    cookies: { getAll: () => jar.getAll(), setAll: (list) => { try { list.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch { /* called from a Server Component */ } } },
  });
}
