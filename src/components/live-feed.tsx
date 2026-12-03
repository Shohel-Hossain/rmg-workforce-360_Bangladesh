"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Radio, Pause, Play } from "lucide-react";
import { useTx } from "@/components/lang-context";
import type { FeedItem } from "@/lib/feed";
import { KindChip, SeverityBadge, IncStatusBadge } from "@/components/incident-ui";

/** Polls the scoped feed. Demo: every 5 s from this server. Production: Supabase Realtime on a view with the same fields. */
export function LiveIncidentFeed({ every = 5000 }: { every?: number }) {
  const t = useTx();
  const [items, setItems] = useState<FeedItem[] | null>(null);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const [paused, setPaused] = useState(false); const [err, setErr] = useState(false); const [stamp, setStamp] = useState("");
  const seen = useRef<Set<string> | null>(null);
  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/incidents/feed", { cache: "no-store" }); if (!r.ok) throw new Error(String(r.status));
      const j = (await r.json()) as { items: FeedItem[]; at: string };
      if (seen.current) { const n = j.items.filter((i) => !seen.current!.has(i.id)).map((i) => i.id); if (n.length) setFresh((f) => new Set([...f, ...n])); }
      seen.current = new Set([...(seen.current ?? []), ...j.items.map((i) => i.id)]);
      setItems(j.items); setErr(false); setStamp(new Date(j.at).toLocaleTimeString());
    } catch { setErr(true); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => { if (document.visibilityState === "visible") load(); }, every);
    return () => clearInterval(t);
  }, [paused, every, load]);
  return (
    <section aria-label="Live safety feed" className="card overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3" style={{ borderColor: "var(--border)" }}>
        <h2 className="flex items-center gap-2 font-display text-lg font-extrabold"><Radio size={18} aria-hidden className={paused || err ? "" : "animate-pulse text-madder-500"} />{t("Live safety feed")}</h2>
        <div className="flex items-center gap-3 text-xs" style={{ color: "var(--muted)" }}>
          <span role="status">{err ? t("Connection lost. Retrying.") : paused ? t("Paused") : stamp ? `${stamp}` : t("Loading…")}</span>
          <button type="button" onClick={() => setPaused((p) => !p)} className="btn !px-2 !py-1 text-xs" aria-label={paused ? "Resume live updates" : "Pause live updates"}>{paused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}</button>
        </div>
      </div>
      <p className="px-4 pt-3 text-xs" style={{ color: "var(--muted)" }}>{t("Reports across factories appear here within seconds. Each shows its status: a report is not a finding until it is verified, and the factory can reply. Anonymous worker reports stay private until a reviewer has looked at them. Demo data is fictional.")}</p>
      <ul className="divide-y px-4 pb-2" style={{ borderColor: "var(--border)" }} aria-live="polite">
        {items === null ? <li className="py-6 text-sm">{t("Loading…")}</li> : items.length === 0 ? <li className="py-6 text-sm">{t("No reports yet.")}</li> : items.map((i) => (
          <li key={i.id} data-feed-id={i.id} className={`flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm ${fresh.has(i.id) ? "bg-amber-50/70 dark:bg-amber-400/10" : ""}`}>
            {fresh.has(i.id) && <span className="rounded bg-madder-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{t("NEW")}</span>}
            <KindChip k={i.kind} /><SeverityBadge s={i.severity} /><IncStatusBadge s={i.status} />
            <span className="min-w-0 flex-1 truncate"><strong>{i.own ? t("Your factory") : i.factory}</strong>{i.district ? ` · ${i.district}` : ""} · {i.date}{i.replied ? " · factory replied" : ""}</span>
            {i.own && <Link href="/incidents" className="text-xs font-semibold underline">{t("Open")}</Link>}
          </li>))}
      </ul>
    </section>
  );
}
