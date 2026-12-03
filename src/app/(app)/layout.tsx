import { redirect } from "next/navigation";
import Link from "next/link";
import { getActor, APP_MODE } from "@/lib/session";
import { ROLE_LABELS, ROLE_SECTIONS, type Section } from "@/lib/rbac";
import { getT, type Key } from "@/lib/i18n";
import { DemoBanner } from "@/components/ui";
import { LangProvider } from "@/components/lang-context";
import { logout, setLang } from "../actions";
import { ds } from "@/lib/store";
import { Logo } from "@/components/brand";
import { LayoutDashboard, Users, UserPlus, Factory, Briefcase, DoorOpen, UserCog, MessageSquareWarning, BadgeCheck, BarChart3, FileText, Landmark, ShieldCheck, ScrollText, Bell, Settings, Lock, LifeBuoy, MapPinned, Flame, LogOut, Languages, KeyRound, type LucideIcon, Building2 } from "lucide-react";

const HREF: Record<Section, string> = {
  dashboard: "/dashboard", workers: "/workers", "worker-register": "/workers/new", factories: "/factories", "factory-dashboard": "/factory-dashboard",
  employment: "/employment", separations: "/separations", "self-service": "/portal", grievances: "/grievances", verification: "/verification",
  analytics: "/analytics", reports: "/reports", stakeholders: "/stakeholders", "admin-users": "/admin/users", "admin-roles": "/admin/roles", "admin-factories": "/admin/factories",
  audit: "/audit", map: "/map", incidents: "/incidents", notifications: "/notifications", settings: "/settings", privacy: "/privacy", help: "/help",
};
const ICON: Record<Section, LucideIcon> = { dashboard: LayoutDashboard, workers: Users, "worker-register": UserPlus, factories: Factory, "factory-dashboard": Factory, employment: Briefcase, separations: DoorOpen, "self-service": UserCog, grievances: MessageSquareWarning, verification: BadgeCheck, analytics: BarChart3, reports: FileText, stakeholders: Landmark, "admin-users": ShieldCheck, "admin-roles": KeyRound, "admin-factories": Building2, audit: ScrollText, map: MapPinned, incidents: Flame, notifications: Bell, settings: Settings, privacy: Lock, help: LifeBuoy };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const a = await getActor();
  if (!a) redirect("/login");
  const { t, lang } = await getT();
  const sections: Section[] = a.role === "worker" ? ["self-service", "grievances", "notifications", "settings", "privacy", "help"] : ROLE_SECTIONS[a.role];
  const unread = ds().notifications.filter((n) => !n.read).length;
  return (
    <div className="min-h-screen md:flex">
      <a href="#main" className="sr-only focus:not-sr-only">Skip to content</a>
      <aside className="print:hidden bg-dye-900 text-dye-100 md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:overflow-y-auto">
        <div className="flex items-center justify-between px-4 py-4 md:block">
          <Link href="/" aria-label="RMG Workforce 360 home"><Logo light /></Link>
          <div className="text-xs text-dye-100/70 md:mt-3"><span className="stitch-border inline-block rounded-full px-2.5 py-0.5">{ROLE_LABELS[a.role]}</span></div>
        </div>
        <nav aria-label="Primary" className="flex gap-1 overflow-x-auto px-2 pb-3 md:block md:space-y-0.5 md:overflow-visible">
          {sections.map((s) => { const Icon = ICON[s]; return (<Link key={s} href={HREF[s]} className="flex items-center gap-2.5 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-dye-100/90 hover:bg-white/10 hover:text-white"><Icon size={17} aria-hidden className="shrink-0 opacity-80" />{t(s as Key)}{s === "notifications" && unread > 0 ? ` (${unread})` : ""}</Link>); })}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        {APP_MODE === "demo" && <div className="print:hidden"><DemoBanner /></div>}
        <header className="print:hidden flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          {a.role !== "worker" && a.role !== "researcher" ? (
            <form action="/workers" className="min-w-0 flex-1 md:max-w-md"><input name="q" aria-label={t("search")} placeholder={t("search")} className="input" /></form>
          ) : <div />}
          <div className="flex items-center gap-2">
            <form action={setLang}><input type="hidden" name="lang" value={lang === "en" ? "bn" : "en"} /><button className="btn" type="submit" aria-label="Switch language"><Languages size={16} aria-hidden />{lang === "en" ? "বাংলা" : "English"}</button></form>
            <Link href="/notifications" className="btn" aria-label={`Notifications, ${unread} unread`}><Bell size={16} aria-hidden />{unread}</Link>
            <form action={logout}><button className="btn" type="submit"><LogOut size={16} aria-hidden />{t("logout")}</button></form>
          </div>
        </header>
        <main id="main" className="p-4 md:p-6"><LangProvider lang={lang}>{children}</LangProvider></main>
      </div>
    </div>
  );
}
