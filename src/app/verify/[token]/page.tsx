import { verifyToken } from "@/lib/qr";
import { ds } from "@/lib/store";
import { StatusBadge } from "@/components/ui";
import { cardStatus, fmtDate } from "@/lib/idcard";
export const metadata = { title: "ID verification", robots: { index: false } };
/** Public page: shows only the minimum needed to confirm an ID is genuine. No contact, address, history or factory. */
export default async function Verify({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const id = verifyToken(decodeURIComponent(token));
  const w = id ? ds().workers.find((x) => x.id === id) : null;
  const cs = w ? cardStatus(w) : "none";
  return (
    <main className="mx-auto max-w-sm px-4 py-12 text-center">
      {w ? (<div className="card p-6"><div className={`text-sm font-semibold ${cs === "valid" ? "text-emerald-800" : "text-red-800"}`}>{cs === "valid" ? "ID card is valid" : cs === "expired" ? "ID card has expired" : "No valid ID card for this worker"}</div>{cs === "valid" && w.idCard && <div className="text-xs">Valid until {fmtDate(w.idCard.expiresOn)}</div>}<div className="mt-2 font-mono text-xl">{w.id}</div><div className="mt-1">{w.name.split(" ")[0]} {w.name.split(" ").slice(1).map((n) => n[0] + ".").join(" ")}</div><div className="mt-2"><StatusBadge status={w.verification} /></div><p className="mt-4 text-xs" style={{ color: "var(--muted)" }}>Limited information only. Demo data is fictional.</p></div>)
        : (<div className="card p-6"><div className="font-semibold text-red-800">Not recognised</div><p className="mt-2 text-sm">This code is invalid or has been altered.</p></div>)}
    </main>
  );
}
