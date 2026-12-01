import Link from "next/link";
export const metadata = { title: "Help & Support" };
const FAQ: [string, string][] = [
  ["How do I correct my information?", "Workers: open My Portal → Request a correction. An administrator reviews it and you are notified."],
  ["A record about me is wrong. What can I do?", "Use “Report an incorrect record” next to the entry, or file a grievance. The record is marked Disputed while it is reviewed. You can appeal a decision."],
  ["Who can see my employment history?", "You, your current factory, and any factory you approve for a verification request. Other factories never see why a previous job ended."],
  ["Is there a blacklist?", "No. The platform has no blacklist, misconduct flag or employability score."],
  ["Why didn't I get an email or SMS?", "Email and SMS providers are not connected yet. In-app notifications work."],
  ["How do I download my ID card?", "My Portal → Download ID card, then use Print → Save as PDF."],
];
export default function Help() {
  return (<main className="mx-auto max-w-3xl px-4 py-10">
    <Link href="/" className="text-sm text-brand-700">← Home</Link>
    <h1 className="mt-3 text-3xl font-bold">Help &amp; Support</h1>
    <div className="mt-5 space-y-3">{FAQ.map(([q, a]) => (<details key={q} className="card p-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-sm">{a}</p></details>))}</div>
    <p className="mt-6 text-sm" style={{ color: "var(--muted)" }}>Support contact details are configured by the operating organisation. None are published in this demo.</p>
  </main>);
}
