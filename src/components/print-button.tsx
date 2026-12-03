"use client";
import { Printer } from "lucide-react";
export function PrintButton() { return <button type="button" className="btn print:hidden" onClick={() => window.print()}><Printer size={16} aria-hidden />Print card</button>; }
