import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getActor } from "@/lib/session";
import { REPORTS, generateReport, reportAllowed, type ReportId } from "@/lib/reports";
import { ds, logAudit } from "@/lib/store";
import { toCsv } from "@/lib/csv";
import { rateLimit, clientKey } from "@/lib/ratelimit";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = await getActor();
  if (!a) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  const def = REPORTS.find((r) => r.id === id);
  if (!def) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (!reportAllowed(a.role, def.id)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (!rateLimit(clientKey(req, "report"), 20)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const sp = new URL(req.url).searchParams;
  const f = Object.fromEntries(["from", "to", "factoryId", "district", "designation", "status", "workerId"].map((k) => [k, sp.get(k) || undefined]));
  // Factory roles are always pinned to their own factory regardless of the filter supplied.
  if (a.factoryId) f.factoryId = a.factoryId;
  const { rows, error } = generateReport(a, id as ReportId, ds(), f);
  if (error) return NextResponse.json({ error }, { status: error === "forbidden" ? 403 : 400 });
  const format = sp.get("format") ?? "csv";
  logAudit(a, `report.${id}.${format}`, `${rows.length} rows`);
  const name = `${id}-demo`;
  const cols = rows[0] ? Object.keys(rows[0]) : [];
  if (format === "xlsx") {
    const wb = new ExcelJS.Workbook(); const ws = wb.addWorksheet(def.title.slice(0, 30));
    ws.addRow(["DEMO DATA — fictional records"]); ws.addRow(cols); ws.getRow(2).font = { bold: true };
    rows.forEach((r) => ws.addRow(cols.map((c) => { const v = r[c]; return typeof v === "string" && /^[=+\-@]/.test(v) ? "'" + v : v; })));
    const buf = await wb.xlsx.writeBuffer();
    return new NextResponse(buf as ArrayBuffer, { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="${name}.xlsx"`, "Cache-Control": "no-store" } });
  }
  if (format === "pdf") {
    const pdf = await PDFDocument.create(); const font = await pdf.embedFont(StandardFonts.Helvetica); const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    let page = pdf.addPage([595, 842]); let y = 800;
    page.drawText(def.title, { x: 40, y, size: 16, font: bold }); y -= 18;
    page.drawText("DEMO DATA - fictional records. Generated " + new Date().toISOString().slice(0, 10), { x: 40, y, size: 9, font, color: rgb(0.6, 0.3, 0) }); y -= 24;
    const w = cols.length ? 515 / cols.length : 515;
    const clip = (s: unknown) => String(s ?? "").replace(/[^\x20-\x7E]/g, "?").slice(0, Math.max(6, Math.floor(w / 5)));
    cols.forEach((c, i) => page.drawText(clip(c), { x: 40 + i * w, y, size: 9, font: bold })); y -= 14;
    for (const r of rows) {
      if (y < 50) { page = pdf.addPage([595, 842]); y = 800; }
      cols.forEach((c, i) => page.drawText(clip(r[c]), { x: 40 + i * w, y, size: 8, font })); y -= 12;
    }
    if (!rows.length) page.drawText("No rows for the selected filters.", { x: 40, y, size: 10, font });
    return new NextResponse(Buffer.from(await pdf.save()), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${name}.pdf"`, "Cache-Control": "no-store" } });
  }
  return new NextResponse(toCsv(rows, cols), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}.csv"`, "Cache-Control": "no-store" } });
}
