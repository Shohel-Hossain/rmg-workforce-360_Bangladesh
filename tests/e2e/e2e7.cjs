// Phase-8: interactive landing sections. Fresh server.
const { chromium } = require("playwright"); const B = process.env.BASE_URL || "http://localhost:3000";
(async () => {
  const b = await chromium.launch(); const out = []; const ok = (n, c) => out.push(`${c ? "PASS" : "FAIL"} ${n}`);
  const p = await (await b.newContext({ viewport: { width: 1200, height: 900 } })).newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(B + "/", { waitUntil: "networkidle" });
  const front = p.locator('section[aria-label="Factory ID cards"] #id-front');
  ok("card playground shows the first factory", (await front.textContent()).includes("Shapla Knit Wear"));
  await p.click('[role=radio]:has-text("Karnaphuli Apparels")'); ok("choosing a factory re-prints the card in its name", (await front.textContent()).includes("Karnaphuli Apparels") && (await p.locator('[role=radio][aria-checked=true]').textContent()).includes("Karnaphuli"));
  const tf = () => p.locator('section[aria-label="Factory ID cards"] button[aria-label] > div').first().evaluate((e) => e.style.transform);
  ok("card starts on the front", (await tf()).includes("rotateY(0"));
  await p.click('button[aria-label="Turn the card over"]'); ok("clicking turns the card over", (await tf()).includes("180deg"));
  ok("back shows the return address", (await p.locator('section[aria-label="Factory ID cards"] #id-back').textContent()).includes("Karnaphuli Apparels"));
  // role lens
  await p.click('#lens-tabs [role=tab]:has-text("Inspector")'); ok("role tab changes the panel", (await p.locator("#lens-panel").textContent()).includes("cluster map"));
  await p.focus('#lens-tabs [role=tab][aria-selected=true]'); await p.keyboard.press("ArrowRight"); ok("arrow key moves to the next tab", (await p.locator('#lens-tabs [role=tab][aria-selected=true]').textContent()).includes("Researcher") && (await p.locator("#lens-panel").textContent()).includes("smaller than 5"));
  ok("worker tab states what it never sees", await (async () => { await p.click('#lens-tabs [role=tab]:has-text("Worker")'); return (await p.locator("#lens-panel").textContent()).includes("never sees"); })());
  ok("no horizontal overflow at desktop", !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
  const m = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); await m.goto(B + "/", { waitUntil: "networkidle" });
  ok("no horizontal overflow on a phone", !(await m.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
  ok("no page errors", errs.length === 0);
  console.log(out.join("\n")); await b.close(); process.exit(out.some((l) => l.startsWith("FAIL")) ? 1 : 0);
})();
