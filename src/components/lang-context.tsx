"use client";
import { createContext, useContext, type ReactNode } from "react";
import { tx, type UiLang } from "@/lib/i18n-ui";
const Ctx = createContext<UiLang>("en");
export const LangProvider = ({ lang, children }: { lang: UiLang; children: ReactNode }) => <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
export const useLang = () => useContext(Ctx);
/** Client-side translate helper. */
export const useTx = () => { const l = useContext(Ctx); return (en: string) => tx(l, en); };

/** Translates a plain string inside server or client trees (needs the LangProvider from the app layout; English elsewhere). */
export function T({ children }: { children: string }) { const t = useTx(); return <>{t(children)}</>; }
