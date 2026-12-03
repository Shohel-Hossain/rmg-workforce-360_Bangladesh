"use client";
import { Printer } from "lucide-react";
import { useTx } from "./lang-context";
export function PrintButton() { const t = useTx(); return <button type="button" className="btn print:hidden" onClick={() => window.print()}><Printer size={16} aria-hidden />{t("Print card")}</button>; }
