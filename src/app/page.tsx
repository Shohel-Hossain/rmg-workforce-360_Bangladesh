import Link from "next/link";
import { DemoBanner } from "@/components/ui";
import { Logo } from "@/components/brand";
import { Avatar } from "@/components/avatar";
import { ClusterMap } from "@/components/cluster-map";
import { OUTLINE, DISTRICT_LABELS, RINGS, project } from "@/lib/mapgeo";
import { buildMapPoints } from "@/lib/mapdata";
import { Hero3D, LazyGarment } from "@/components/home-3d-loader";
import { Tilt } from "@/components/tilt";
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
// Thread colours of a kantha quilt: indigo, madder red, turmeric, leaf green.
const JOURNEY = [
  { Icon: IdCard, t: "Register once", d: "A worker gets one ID, a WR-number, with a photo and a QR code that confirms it is real.", bg: "#1E2F5C", fg: "#fff", dark: false },
  { Icon: BadgeCheck, t: "Work is recorded", d: "Each joining, transfer and promotion is added by the factory and confirmed by review.", bg: "#C8372D", fg: "#fff", dark: false },
  { Icon: MessageSquareReply, t: "Leaving is a neutral record", d: "The factory states what happened in a short comment. The worker can read it, reply and dispute it.", bg: "#E7A117", fg: "#18264A", dark: true },
  { Icon: ShieldCheck, t: "The next employer asks", d: "The worker decides whether to share. If allowed, the new factory sees the history, comments and replies together.", bg: "#0B7F56", fg: "#fff", dark: false },
];
const NEVER = ["A blacklist, a ranking or an employability score", "A comment the worker cannot read or answer", "A factory seeing history the worker did not allow", "A safety report presented as a finding before it is verified"];
const ALWAYS = ["A neutral category for every separation", "The worker's reply shown beside the factory's comment", "A visible Disputed label while a record is under review", "The factory's right of reply on every safety report"];

export default function Landing() {
  const d = ds();
  const points = buildMapPoints(null, d, "aggregate", project);
  const roles = DEMO_ROLES.filter(([r]) => demoRoleAllowed(r));
  const stats: [string, string, string][] = [[String(d.factories.length), "fictional factories", "#3F5FB8"], [String(d.workers.length), "worker records", "#C8372D"], [String(new Set(d.factories.map((f) => f.division)).size), "divisions covered", "#E7A117"], [String(d.incidents.length), "safety reports, each with a status", "#0B7F56"]];
  return (
    <div>
      {APP_MODE === "demo" && <DemoBanner />}
      <div className="weave relative overflow-hidden">
        <header className="relative mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Logo />
          <nav className="flex items-center gap-5 text-sm font-semibold" style={{ color: "var(--text)" }}><Link href="/privacy" className="hidden hover:underline sm:inline">Privacy</Link><Link href="/help" className="hidden hover:underline sm:inline">Help</Link><Link className="btn btn-primary" href="/login">Sign in</Link></nav>
        </header>
        <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-24 pt-8 lg:grid-cols-[1.1fr_0.9fr] lg:pb-32 lg:pt-14">
          {/* one thread, stitched in once on load, from the headline to the hoop */}
          <svg aria-hidden className="thread-in pointer-events-none absolute inset-x-0 bottom-0 hidden h-24 w-full lg:block" viewBox="0 0 1200 160" preserveAspectRatio="none"><path d="M60 120 C 340 150, 520 30, 760 70 S 1000 110, 1150 60" fill="none" stroke="#C8372D" strokeWidth="2.4" strokeDasharray="9 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" /></svg>
          <div className="relative">
            <h1 className="font-display text-[46px] font-extrabold leading-[0.98] tracking-tight text-[var(--text)] sm:text-6xl lg:text-[68px]">One industry.<br />One workforce.<br />One record that stays honest.</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed" style={{ color: "var(--muted)" }}>A proposed platform for Bangladesh&apos;s ready-made garment sector. A worker&apos;s verified work history belongs to the worker, and factory safety is seen the same way by everyone.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link href="/login" className="btn btn-primary !px-5 !py-3 !text-base">{APP_MODE === "demo" ? "Explore the demo" : "Sign in"}</Link><Link href="/privacy" className="btn !px-5 !py-3 !text-base">Read the data policy</Link></div>
          </div>
          <div className="relative">
            <Hero3D rings={RINGS} pillars={points.map((p) => ({ x: p.x, y: p.y, n: p.factories, district: p.district }))}>
              <ClusterMap compact outline={OUTLINE} points={points} labels={DISTRICT_LABELS} mode="aggregate" />
            </Hero3D>
            <div className="mt-5 w-full max-w-[19rem] rounded-xl bg-white p-3 text-dye-900 shadow-xl ring-1 ring-black/5 sm:absolute sm:right-[-1.5rem] sm:top-[3%] sm:mt-0 sm:rotate-2" style={{ animation: "pop .5s .5s both" }}>
              <div className="flex items-center gap-3">
                <Avatar id="WR-100777" gender="female" size={52} label="Illustrated demo portrait" />
                <div className="min-w-0"><div className="truncate text-sm font-bold">Nasrin Akter</div><div className="font-mono text-xs text-slate-600">WR-100777</div><div className="mt-0.5 text-[11px] text-emerald-700">Verified · 3 jobs · sharing allowed</div></div>
              </div>
              <div className="mt-2 border-t border-slate-200 pt-2 text-[11px] leading-snug text-slate-600">Demo ID. Fictional person, illustrated portrait.</div>
            </div>
          </div>
        </section>
      </div>

      <main>
        <section aria-label="Demo figures" className="border-y bg-[var(--surface)]" style={{ borderColor: "var(--border)" }}>
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-4 sm:grid-cols-4">
            {stats.map(([n, l, c]) => (<div key={l} className="py-8 sm:px-6 sm:first:pl-0"><div className="flex items-center gap-3"><span aria-hidden className="h-8 w-1.5 rounded-full" style={{ background: c }} /><span className="font-display text-5xl font-extrabold leading-none text-[var(--text)]">{n}</span></div><div className="mt-2 pl-[18px] text-sm" style={{ color: "var(--muted)" }}>{l}</div></div>))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="max-w-2xl font-display text-4xl font-extrabold leading-tight text-[var(--text)] sm:text-5xl">A worker&apos;s career, stitched into one record</h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {JOURNEY.map(({ Icon, t, d: desc, bg, fg, dark }, i) => (
              <li key={t}><Tilt className="h-full"><div className={`swatch ${dark ? "swatch-dark" : ""} flex h-full min-h-[17rem] flex-col rounded-2xl p-7`} style={{ background: bg, color: fg }}>
                <div className="flex items-center justify-between"><Icon size={28} aria-hidden /><span className="text-sm font-semibold opacity-80">Step {i + 1}</span></div>
                <h3 className="mt-auto pt-10 font-display text-2xl font-extrabold leading-tight">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed opacity-90">{desc}</p>
              </div></Tilt></li>))}
          </ol>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-20">
          <h2 className="font-display text-4xl font-extrabold leading-tight text-[var(--text)] sm:text-5xl">What you can open</h2>
          <ul className="mt-8 divide-y border-y" style={{ borderColor: "var(--border-strong)" }}>
            {[
              { Icon: MapPinned, c: "#2F4FA3", t: "Every factory on one map", d: "See where garment factories cluster across Bangladesh, zoom into a belt, and switch to the safety layer for fires, hazards and violations by place and year.", href: "/login", cta: "Open the map" },
              { Icon: Flame, c: "#C8372D", t: "Safety, with the facts attached", d: "Each report shows its source and status, and the factory can reply. Nothing is called a finding until it is verified.", href: "/login", cta: "See incidents" },
              { Icon: Box, c: "#0B7F56", t: "Walk around a factory in 3D", d: "Floors, exits and sprinklers drawn from declared figures, with incident markers on the floor they happened.", href: "/login", cta: "Open a factory", garment: true },
              { Icon: Handshake, c: "#E7A117", t: "Rights and language built in", d: "Reply, dispute and appeal on every record, in a mobile-first portal in Bangla and English.", href: "/privacy", cta: "Read the policy" },
            ].map(({ Icon, c, t, d: desc, href, cta, garment }) => (
              <li key={t} className="group grid items-center gap-4 py-7 sm:grid-cols-[4rem_1fr_auto] sm:gap-8">
                <span className="grid h-14 w-14 place-items-center rounded-2xl text-white" style={{ background: c }}><Icon size={26} aria-hidden /></span>
                <div><h3 className="font-display text-2xl font-extrabold leading-tight text-[var(--text)]">{t}</h3><p className="mt-1 max-w-2xl text-[15px] leading-relaxed" style={{ color: "var(--muted)" }}>{desc}</p></div>
                <div className="flex items-center gap-4">
                  {garment && <LazyGarment className="hidden h-24 w-24 sm:block" />}
                  <Link href={href} className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-bold text-[var(--text)] hover:underline">{cta} <ArrowRight size={16} aria-hidden className="transition group-hover:translate-x-1" /></Link>
                </div>
              </li>))}
          </ul>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-20">
          <h2 className="font-display text-4xl font-extrabold leading-tight text-[var(--text)] sm:text-5xl">Fair to workers and to factories</h2>
          <div className="mt-8 grid overflow-hidden rounded-2xl md:grid-cols-2">
            <div className="p-8 text-white" style={{ background: "#18264A" }}><h3 className="font-display text-xl font-extrabold">What it will never do</h3><ul className="mt-4 space-y-3">{NEVER.map((x) => (<li key={x} className="flex gap-3 text-[15px]"><X size={20} className="mt-0.5 shrink-0 text-[#F5B7AE]" aria-hidden />{x}</li>))}</ul></div>
            <div className="bg-[var(--surface)] p-8"><h3 className="font-display text-xl font-extrabold text-[var(--text)]">What every record carries</h3><ul className="mt-4 space-y-3">{ALWAYS.map((x) => (<li key={x} className="flex gap-3 text-[15px]"><Check size={20} className="mt-0.5 shrink-0 text-brand-600" aria-hidden />{x}</li>))}</ul></div>
          </div>
        </section>

        {APP_MODE === "demo" && (
          <section className="py-16 text-white" style={{ background: "#18264A" }}>
            <div className="mx-auto max-w-6xl px-4">
              <h2 className="font-display text-4xl font-extrabold">Try it as someone who uses it</h2>
              <p className="mt-2 max-w-2xl text-sm text-dye-100/80">No password. Everything is fictional and stays in memory.</p>
              <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {roles.map(([r, t, desc]) => (<form key={r} action={demoLogin} className="flex flex-col rounded-xl bg-white p-5 text-dye-900"><input type="hidden" name="role" value={r} /><div className="font-display text-lg font-extrabold">{t}</div><p className="mt-1 flex-1 text-sm text-slate-600">{desc}</p><button className="btn btn-primary mt-4 w-full justify-center">Open as {t.split(" (")[0].toLowerCase()}</button></form>))}
              </div>
            </div>
          </section>
        )}
        <section className="mx-auto max-w-6xl px-4 py-14">
          <div className="stitch-border rounded-xl p-5 text-sm">
            <h2 className="font-bold">Institutional status</h2>
            <p className="mt-1 max-w-3xl leading-relaxed">BGMEA, BKMEA, DIFE and government portals shown here are <strong>proposed stakeholder portals</strong>. No endorsement, partnership, approval or integration with any of these bodies is claimed, official logos are not used, and membership and safety data are not connected to any official source.</p>
          </div>
        </section>
      </main>
      <footer className="border-t py-6 text-center text-xs" style={{ color: "var(--muted)", borderColor: "var(--border)" }}>RMG WORKFORCE 360 · concept platform · all demo records are fictional</footer>
    </div>
  );
}
