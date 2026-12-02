"use client";
import Link from "next/link";
import { useState } from "react";

const COPY = {
  en: { h: ["One industry.", "One workforce.", "One record that stays honest."], p: "A proposed platform for Bangladesh's ready-made garment sector. A worker's verified work history belongs to the worker, and factory safety is seen the same way by everyone.", demo: "Explore the demo", signin: "Sign in", policy: "Read the data policy" },
  bn: { h: ["এক শিল্প।", "এক শ্রমশক্তি।", "একটি সৎ রেকর্ড।"], p: "বাংলাদেশের তৈরি পোশাক খাতের জন্য একটি প্রস্তাবিত প্ল্যাটফর্ম। শ্রমিকের যাচাইকৃত কাজের ইতিহাস শ্রমিকেরই, আর কারখানার নিরাপত্তা সবার কাছে একইভাবে দৃশ্যমান।", demo: "ডেমো দেখুন", signin: "সাইন ইন", policy: "ডেটা নীতি পড়ুন" },
} as const;

export function HeroCopy({ demo }: { demo: boolean }) {
  const [lang, setLang] = useState<"en" | "bn">("en");
  const c = COPY[lang];
  return (
    <div lang={lang}>
      <div role="group" aria-label="Language" className="mb-5 inline-flex overflow-hidden rounded-lg border text-xs font-semibold" style={{ borderColor: "var(--border-strong)" }}>
        {([["en", "English"], ["bn", "বাংলা"]] as const).map(([k, l]) => (<button key={k} type="button" lang={k} aria-pressed={lang === k} onClick={() => setLang(k)} className={`px-3 py-1.5 ${lang === k ? "bg-dye-800 text-white" : "bg-[var(--surface)]"}`}>{l}</button>))}
      </div>
      <h1 className="font-display text-[46px] font-extrabold leading-[0.98] tracking-tight text-[var(--text)] sm:text-6xl lg:text-[68px]">{c.h.map((l, i) => (<span key={i} className="block">{l}</span>))}</h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed" style={{ color: "var(--muted)" }}>{c.p}</p>
      <div className="mt-8 flex flex-wrap gap-3"><Link href="/login" className="btn btn-primary !px-5 !py-3 !text-base">{demo ? c.demo : c.signin}</Link><Link href="/privacy" className="btn !px-5 !py-3 !text-base">{c.policy}</Link></div>
    </div>
  );
}
