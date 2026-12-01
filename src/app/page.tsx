import Link from "next/link";
import { DemoBanner } from "@/components/ui";
import { Logo, Stitch } from "@/components/brand";
import { ClusterMap } from "@/components/cluster-map";
import { OUTLINE, DISTRICT_LABELS, project } from "@/lib/mapgeo";
import { buildMapPoints } from "@/lib/mapdata";
import { ds } from "@/lib/store";
import { APP_MODE } from "@/lib/session";
import { demoLogin } from "./actions";
import { demoRoleAllowed } from "@/lib/demo-config";
import { ShieldCheck, Handshake, Flame, Languages } from "lucide-react";

const DEMO_ROLES: [string, string, string][] = [
  ["factory_hr_manager", "Factory HR", "Register workers, record joinings and separations, report incidents"],
  ["worker", "Worker", "See your own record, dispute an entry, allow or deny verification"],
  ["researcher", "Researcher", "Aggregated statistics only, small groups hidden"],
  ["dife_officer", "Inspector (proposed portal)", "Cluster map, incidents, review queue"],
];
const PRINCIPLES = [
  { Icon: Handshake, t: "A worker's record belongs to the worker", d: "Every separation is a neutral entry the worker can acknowledge, dispute and appeal. There is no blacklist and no score." },
  { Icon: ShieldCheck, t: "Verification needs consent", d: "A new employer sees a worker's history only after the worker agrees, and never sees why a previous job ended." },
  { Icon: Flame, t: "Safety is visible, and fair", d: "Incidents carry a source and a status. A report is not a finding until it is verified, and the factory can respond." },
  { Icon: Languages, t: "Built for the shop floor", d: "A mobile-first worker portal in Bangla and English." },
];
export default function Landing() {
  const points = buildMapPoints(null, ds(), "aggregate", project);
  const roles = DEMO_ROLES.filter(([r]) => demoRoleAllowed(r));
  return (
    <div>
      {APP_MODE === "demo" && <DemoBanner />}
      <div className="bg-dye-900 text-white">
        <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Logo light />
          <nav className="flex items-center gap-5 text-sm font-medium text-dye-100"><Link href="/privacy" className="hidden hover:text-white sm:inline">Privacy</Link><Link href="/help" className="hidden hover:text-white sm:inline">Help</Link><Link className="btn btn-primary" href="/login">Sign in</Link></nav>
        </header>
        <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-14 pt-6 lg:grid-cols-[1.05fr_0.95fr] lg:pb-20 lg:pt-12">
          <div>
            <h1 className="font-display text-[44px] font-extrabold leading-[1.02] tracking-tight sm:text-5xl lg:text-[56px]">One Industry.<br />One Workforce.<br />One Trusted Information System.</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-dye-100/90">A proposed platform for Bangladesh&apos;s ready-made garment sector: verified work histories, worker rights, and a shared, fair view of factory safety.</p>
            <div className="mt-7 flex flex-wrap gap-3"><Link href="/login" className="btn btn-primary !px-5 !py-2.5">{APP_MODE === "demo" ? "Explore the demo" : "Sign in"}</Link><Link href="/privacy" className="btn !border-white/30 !bg-transparent !px-5 !py-2.5 !text-white hover:!bg-white/10">Read the data policy</Link></div>
          </div>
          <figure className="m-0">
            <div className="rounded-2xl p-2" style={{ background: "rgba(255,255,255,0.06)" }}><ClusterMap compact outline={OUTLINE} points={points} labels={DISTRICT_LABELS} mode="aggregate" /></div>
            <figcaption className="mt-2 text-xs text-dye-100/70">Demo data: {points.reduce((s, p) => s + p.factories, 0)} fictional factories in {points.length} districts. Districts with fewer than 5 factories are hidden.</figcaption>
          </figure>
        </section>
      </div>

      <main className="mx-auto max-w-6xl px-4">
        <section className="grid gap-8 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map(({ Icon, t, d }) => (<div key={t}><Icon size={22} className="text-brand-600" aria-hidden /><h2 className="mt-3 text-lg font-bold leading-snug">{t}</h2><p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>{d}</p></div>))}
        </section>
        <Stitch />
        {APP_MODE === "demo" && (
          <section className="py-12">
            <h2 className="text-2xl font-extrabold">Try it as someone who uses it</h2>
            <p className="mt-1 max-w-2xl text-sm" style={{ color: "var(--muted)" }}>No password. Everything is fictional and stays in memory.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {roles.map(([r, t, d]) => (<form key={r} action={demoLogin} className="card p-4"><input type="hidden" name="role" value={r} /><div className="font-bold">{t}</div><p className="mt-1 min-h-[3.5rem] text-sm" style={{ color: "var(--muted)" }}>{d}</p><button className="btn mt-2 w-full justify-center">Open as {t.split(" (")[0].toLowerCase()}</button></form>))}
            </div>
          </section>
        )}
        <section className="stitch-border mb-14 rounded-xl p-5 text-sm">
          <h2 className="font-bold">Institutional status</h2>
          <p className="mt-1 max-w-3xl leading-relaxed">BGMEA, BKMEA, DIFE and government portals shown here are <strong>proposed stakeholder portals</strong>. No endorsement, partnership, approval or integration with any of these bodies is claimed, official logos are not used, and membership and safety data are not connected to any official source.</p>
        </section>
      </main>
      <footer className="border-t py-6 text-center text-xs" style={{ color: "var(--muted)", borderColor: "var(--border)" }}>RMG WORKFORCE 360 · concept platform · all demo records are fictional</footer>
    </div>
  );
}
