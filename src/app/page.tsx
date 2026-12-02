import Link from "next/link";
import { DemoBanner } from "@/components/ui";
import { Logo, Stitch } from "@/components/brand";
import { Avatar } from "@/components/avatar";
import { ClusterMap } from "@/components/cluster-map";
import { OUTLINE, DISTRICT_LABELS, RINGS, project } from "@/lib/mapgeo";
import { Hero3D, LazyGarment } from "@/components/home-3d-loader";
import { Tilt } from "@/components/tilt";
import { buildMapPoints } from "@/lib/mapdata";
import { ds } from "@/lib/store";
import { APP_MODE } from "@/lib/session";
import { demoLogin } from "./actions";
import { demoRoleAllowed } from "@/lib/demo-config";
import { ShieldCheck, Handshake, Flame, MapPinned, Box, IdCard, BadgeCheck, MessageSquareReply, Check, X, ArrowRight } from "lucide-react";

const DEMO_ROLES: [string, string, string][] = [
  ["factory_hr_manager", "Factory HR", "Register workers, record joinings and separations, report incidents"],
  ["worker", "Worker", "See your own record, reply to a comment, allow or deny verification"],
  ["researcher", "Researcher", "Aggregated statistics only, small groups hidden"],
  ["dife_officer", "Inspector (proposed portal)", "Cluster map, incidents, review queue"],
];
const JOURNEY = [
  { Icon: IdCard, t: "Register once", d: "A worker gets one ID, WR-number, with a photo and a QR code that confirms it is real." },
  { Icon: BadgeCheck, t: "Work is recorded", d: "Each joining, transfer and promotion is added by the factory and confirmed by review." },
  { Icon: MessageSquareReply, t: "Leaving is a neutral record", d: "The factory states what happened in a short comment. The worker can read it, reply and dispute it." },
  { Icon: ShieldCheck, t: "The next employer asks", d: "The worker decides whether to share. If allowed, the new factory sees the history, comments and replies together." },
];
const NEVER = ["A blacklist, a ranking or an employability score", "A comment the worker cannot read or answer", "A factory seeing history the worker did not allow", "A safety report presented as a finding before it is verified"];
const ALWAYS = ["A neutral category for every separation", "The worker's reply shown beside the factory's comment", "A visible Disputed label while a record is under review", "The factory's right of reply on every safety report"];

export default function Landing() {
  const d = ds();
  const points = buildMapPoints(null, d, "aggregate", project);
  const roles = DEMO_ROLES.filter(([r]) => demoRoleAllowed(r));
  const stats: [string, string][] = [[String(d.factories.length), "fictional factories"], [String(d.workers.length), "worker records"], [String(new Set(d.factories.map((f) => f.division)).size), "divisions covered"], [String(d.incidents.length), "safety reports, each with a status"]];
  return (
    <div>
      {APP_MODE === "demo" && <DemoBanner />}
      <div className="relative overflow-hidden bg-dye-900 text-white">
        {/* thread: one running stitch that runs from the headline towards the map */}
        <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full opacity-60" preserveAspectRatio="none" viewBox="0 0 1200 600">
          <path d="M-20 470 C 220 520, 360 330, 620 360 S 980 250, 1230 120" fill="none" stroke="#2FD38F" strokeWidth="1.6" strokeDasharray="7 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity=".45" />
        </svg>
        <header className="relative mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Logo light />
          <nav className="flex items-center gap-5 text-sm font-medium text-dye-100"><Link href="/privacy" className="hidden hover:text-white sm:inline">Privacy</Link><Link href="/help" className="hidden hover:text-white sm:inline">Help</Link><Link className="btn btn-primary" href="/login">Sign in</Link></nav>
        </header>
        <section className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-6 lg:grid-cols-[1.05fr_0.95fr] lg:pb-24 lg:pt-12">
          <div>
            <h1 className="font-display text-[44px] font-extrabold leading-[1.02] tracking-tight sm:text-5xl lg:text-[56px]">One Industry.<br />One Workforce.<br />One Trusted Information System.</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-dye-100/90">A proposed platform for Bangladesh&apos;s ready-made garment sector: a worker&apos;s verified work history that belongs to the worker, and a shared, fair view of factory safety.</p>
            <div className="mt-7 flex flex-wrap gap-3"><Link href="/login" className="btn btn-primary !px-5 !py-2.5">{APP_MODE === "demo" ? "Explore the demo" : "Sign in"}</Link><Link href="/privacy" className="btn !border-white/30 !bg-transparent !px-5 !py-2.5 !text-white hover:!bg-white/10">Read the data policy</Link></div>
          </div>
          <div className="relative">
            <Hero3D rings={RINGS} pillars={points.map((p) => ({ x: p.x, y: p.y, n: p.factories, district: p.district }))}>
              <div className="rounded-2xl p-2" style={{ background: "rgba(255,255,255,0.06)" }}><ClusterMap compact outline={OUTLINE} points={points} labels={DISTRICT_LABELS} mode="aggregate" /></div>
            </Hero3D>
            <p className="mt-2 text-xs text-dye-100/70 sm:ml-auto sm:max-w-[12rem] sm:text-right">Demo data: {points.reduce((s, p) => s + p.factories, 0)} fictional factories in {points.length} districts. Districts with fewer than 5 factories are hidden.</p>
            {/* a worker ID, to show who the record belongs to */}
            <div className="mt-4 w-full max-w-[19rem] rounded-xl bg-white p-3 text-dye-900 shadow-2xl sm:absolute sm:-bottom-6 sm:-left-8 sm:mt-0 sm:-rotate-2" style={{ animation: "pop .5s .3s both" }}>
              <div className="flex items-center gap-3">
                <Avatar id="WR-100777" gender="female" size={52} label="Illustrated demo portrait" />
                <div className="min-w-0"><div className="truncate text-sm font-bold">Nasrin Akter</div><div className="font-mono text-xs text-slate-600">WR-100777</div><div className="mt-0.5 text-[11px] text-emerald-700">Verified · 3 jobs · sharing allowed</div></div>
              </div>
              <div className="mt-2 border-t border-slate-200 pt-2 text-[11px] leading-snug text-slate-600">Demo ID. Fictional person, illustrated portrait.</div>
            </div>
          </div>
        </section>
      </div>

      <main className="mx-auto max-w-6xl px-4">
        <section aria-label="Demo figures" className="grid grid-cols-2 gap-x-6 gap-y-6 py-12 sm:grid-cols-4">
          {stats.map(([n, l]) => (<div key={l} className="border-l-2 pl-4" style={{ borderColor: "#0f9d6b" }}><div className="font-display text-4xl font-extrabold leading-none">{n}</div><div className="mt-1 text-sm" style={{ color: "var(--muted)" }}>{l}</div></div>))}
        </section>
        <Stitch />

        <section className="py-14">
          <h2 className="max-w-2xl font-display text-3xl font-extrabold leading-tight sm:text-4xl">A worker&apos;s career, stitched into one record</h2>
          <ol className="relative mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div aria-hidden className="stitch absolute left-0 right-0 top-[22px] hidden h-px lg:block" />
            {JOURNEY.map(({ Icon, t, d: desc }, i) => (
              <li key={t} className="relative">
                <span className="relative grid h-11 w-11 place-items-center rounded-full bg-dye-800 text-white ring-4" style={{ ["--tw-ring-color" as string]: "var(--bg)" }}><Icon size={20} aria-hidden /><span className="sr-only">Step {i + 1}: </span></span>
                <h3 className="mt-4 text-lg font-bold leading-snug">{t}</h3>
                <p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>{desc}</p>
              </li>))}
          </ol>
        </section>

        <section className="grid gap-4 pb-14 lg:grid-cols-6">
          <Tilt className="lg:col-span-4">
            <Link href="/login" className="card group relative block h-full overflow-hidden p-6" style={{ background: "linear-gradient(135deg,#121C38,#1E2F5C)", color: "#fff", borderColor: "#243460" }}>
              <MapPinned size={24} className="text-emerald-300" aria-hidden />
              <h3 className="mt-3 font-display text-2xl font-extrabold">Every factory on one map</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-dye-100/85">See where garment factories cluster across Bangladesh, zoom into a belt, and switch to the safety layer to see fires, hazards and violations by place and year.</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-300">Open the map <ArrowRight size={16} aria-hidden className="transition group-hover:translate-x-1" /></span>
            </Link>
          </Tilt>
          <Tilt className="lg:col-span-2"><div className="card flex h-full flex-col justify-between p-6"><Flame size={24} className="text-madder-500" aria-hidden /><div><h3 className="mt-3 text-lg font-bold">Safety, with the facts attached</h3><p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>Each report shows its source and status. The factory can reply.</p></div></div></Tilt>
          <Tilt className="lg:col-span-4">
            <div className="card relative grid h-full overflow-hidden p-6 sm:grid-cols-[1fr_11rem]">
              <div><Box size={24} className="text-brand-600" aria-hidden /><h3 className="mt-3 text-lg font-bold">Walk around a factory in 3D</h3><p className="mt-1 max-w-md text-sm leading-relaxed" style={{ color: "var(--muted)" }}>Floors, exits and sprinklers drawn from declared figures, with incident markers on the floor they happened. A sample garment turns beside it.</p></div>
              <LazyGarment className="mx-auto mt-3 h-40 w-40 sm:mt-0 sm:h-full sm:min-h-[10rem] sm:w-full" />
            </div>
          </Tilt>
          <Tilt className="lg:col-span-2"><div className="card flex h-full flex-col justify-between p-6"><Handshake size={24} className="text-brand-600" aria-hidden /><div><h3 className="mt-3 text-lg font-bold">Rights and language built in</h3><p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>Reply, dispute and appeal on every record, in a mobile-first portal in Bangla and English.</p></div></div></Tilt>
        </section>

        <section className="pb-14">
          <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Fair to workers and to factories</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="card p-6"><h3 className="font-bold">What it will never do</h3><ul className="mt-3 space-y-2.5">{NEVER.map((x) => (<li key={x} className="flex gap-2.5 text-sm"><X size={18} className="mt-0.5 shrink-0 text-madder-500" aria-hidden />{x}</li>))}</ul></div>
            <div className="card p-6"><h3 className="font-bold">What every record carries</h3><ul className="mt-3 space-y-2.5">{ALWAYS.map((x) => (<li key={x} className="flex gap-2.5 text-sm"><Check size={18} className="mt-0.5 shrink-0 text-brand-600" aria-hidden />{x}</li>))}</ul></div>
          </div>
        </section>

        {APP_MODE === "demo" && (
          <section className="pb-14">
            <h2 className="font-display text-3xl font-extrabold">Try it as someone who uses it</h2>
            <p className="mt-1 max-w-2xl text-sm" style={{ color: "var(--muted)" }}>No password. Everything is fictional and stays in memory.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {roles.map(([r, t, desc]) => (<form key={r} action={demoLogin} className="card p-4"><input type="hidden" name="role" value={r} /><div className="font-bold">{t}</div><p className="mt-1 min-h-[3.5rem] text-sm" style={{ color: "var(--muted)" }}>{desc}</p><button className="btn mt-2 w-full justify-center">Open as {t.split(" (")[0].toLowerCase()}</button></form>))}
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
