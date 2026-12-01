import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource/noto-sans-bengali/400.css";
import "@fontsource/noto-sans-bengali/700.css";
import "./globals.css";
import { getLang } from "@/lib/i18n";

export const metadata: Metadata = {
  title: { default: "RMG WORKFORCE 360", template: "%s · RMG WORKFORCE 360" },
  description: "One Industry. One Workforce. One Trusted Information System. A proposed workforce information platform for Bangladesh's RMG industry.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#18264A" };
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (<html lang={lang}><body className="min-h-screen antialiased">{children}</body></html>);
}
