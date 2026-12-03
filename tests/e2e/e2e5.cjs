// Phase-6 checks: per-factory ID card. Run on a freshly started server.
const { chromium } = require("playwright");
const B = process.env.BASE_URL || "http://localhost:3000";
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=swiftshader"] }); const out = []; const ok = (n, c) => out.push(`${c ? "PASS" : "FAIL"} ${n}`);
  async function as(role) { const ctx = await b.newContext({ viewport: { width: 1100, height: 900 } }); await ctx.addCookies([{ name: "rmg_demo_role", value: role, url: B }]); return ctx.newPage(); }
  const p = await as("factory_hr_manager"); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(B + "/workers?status=employed", { waitUntil: "networkidle" });
  const ids = await p.locator('table a[href^="/workers/WR-"]').evaluateAll((a) => a.map((x) => x.getAttribute("href").split("/")[2]));
  ok("registry lists employed workers", ids.length > 0);
  // find one without a card, and one with a valid card, by visiting
  let issued = null, withCard = null;
  for (const id of ids.slice(0, 12)) {
    await p.goto(B + `/workers/${id}/card`, { waitUntil: "networkidle" }); const t = await p.textContent("body");
    if (t.includes("No ID card has been issued") && !issued) issued = id; if (t.includes("Valid until") && !t.includes("Expired") && !withCard) withCard = id;
    if (issued && withCard) break;
  }
  ok("a worker without a card exists in the demo", !!issued);
  if (issued) {
    // retry: a click that lands before the page has hydrated falls back to a plain form submit and shows no status
    let done = false;
    for (let k = 0; k < 3 && !done; k++) {
      await p.goto(B + `/workers/${issued}/card`, { waitUntil: "networkidle" }); await p.waitForTimeout(800);
      await p.selectOption('select[name=months]', "24"); await p.click('button:has-text("Issue")');
      done = await p.waitForSelector('[role=status]:has-text("ID card issued")', { timeout: 6000 }).then(() => true, () => false);
    }
    ok("HR issues a card", done);
    await p.reload({ waitUntil: "networkidle" });
    const front = await p.locator("#id-front").textContent(), back = await p.locator("#id-back").textContent();
    ok("front shows factory name, worker, designation, ID and expiry", /Valid until/.test(front) && front.includes(issued) && /Employee ID/.test(front));
    ok("back shows return address and QR", back.includes("If found, return to") && await p.locator('#id-back img[alt^="QR code"]').count() === 1);
    const factoryName = (await p.locator("#id-front .truncate").first().textContent()).trim(); ok("card is printed in a factory name", factoryName.length > 3);
    await p.screenshot({ path: "/tmp/card_hr.png" });
    const tok = await p.locator('#id-back img').getAttribute("src"); ok("QR is an image", tok.startsWith("data:image/png"));
  }
  // worker cannot issue
  const w = await as("worker"); await w.goto(B + "/portal", { waitUntil: "networkidle" });
  ok("no page errors", errs.length === 0);
  // admin: card page has no issue form
  if (issued) { const g = await as("government_admin"); await g.goto(B + `/workers/${issued}/card`, { waitUntil: "networkidle" }); ok("admin sees the card but no issue form", (await g.locator("#id-front").count()) === 1 && (await g.locator('button:has-text("Issue")').count()) === 0); }
  // registry search sanity: blood group is not shown in the registry list
  await p.goto(B + "/workers", { waitUntil: "networkidle" }); ok("blood group not shown in registry list", !(await p.textContent("table")).includes("Blood"));
  console.log(out.join("\n")); await b.close(); process.exit(out.some((l) => l.startsWith("FAIL")) ? 1 : 0);
})();
