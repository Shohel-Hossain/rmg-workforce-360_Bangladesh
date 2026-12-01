import Link from "next/link";
export const metadata = { title: "Access denied" };
export default function Forbidden() {
  return (<main className="mx-auto max-w-lg px-4 py-20 text-center"><h1 className="text-2xl font-bold">Access denied</h1><p className="mt-2" style={{ color: "var(--muted)" }}>Your role is not authorised to view this page. This attempt is not an error; permissions are enforced on the server.</p><Link href="/" className="btn mt-4">Go home</Link></main>);
}
