// Phase-5 checks: live incident feed and landing control room. Run on a freshly started server (DEMO_ALLOW_ADMIN=true).
const { chromium } = require("playwright");
const B = process.env.BASE_URL || "http://localhost:3000";
(async () => {
  const b = await chromium.launch(); const out = []; const ok = (n, c) => out.push(`${c ? "PASS" : "FAIL"} ${n}`);
  async function as(role) { const ctx = await b.newContext(); if (role) await ctx.addCookies([{ name: "rmg_demo_role", value: role, url: B }]); return ctx.newPage(); }
  // public pulse is counts only
  const pr = await (await fetch(B + "/api/public/pulse")).json(); ok("public pulse has counts only", Object.keys(pr).sort().join() === "open,reported,total,underReview,verified");
  ok("feed API needs sign-in", (await fetch(B + "/api/incidents/feed")).status === 401);
  // landing control room
  const land = await as(""); const errs = []; land.on("pageerror", (e) => errs.push(String(e)));
  await land.goto(B + "/", { waitUntil: "networkidle" });
  ok("landing has the live control room", (await land.textContent("body")).includes("When a factory reports, everyone sees it"));
  await land.waitForTimeout(1500); ok("3D factory canvas renders on landing", await land.locator('[aria-label*="garment factory"] canvas, canvas[aria-label*="garment factory"]').count() === 1);
  const before = Number((await land.locator("dl dd").first().textContent()).trim());
  // two signed-in viewers watching the feed
  const gov = await as("government_admin"); await gov.goto(B + "/incidents", { waitUntil: "networkidle" });
  ok("live feed is on the incidents page", await gov.locator('section[aria-label="Live safety feed"]').count() === 1);
  const owner = await as("factory_owner"); await owner.goto(B + "/factory-dashboard", { waitUntil: "networkidle" });
  ok("live feed is on the factory dashboard", await owner.locator('section[aria-label="Live safety feed"]').count() === 1);
  // HR reports an incident
  const hr = await as("factory_hr_manager"); await hr.goto(B + "/incidents", { waitUntil: "networkidle" });
  await hr.click('summary:has-text("Report an incident")');
  await hr.selectOption('select[name=kind]', "electrical"); await hr.fill('input[name=date]', "2026-12-03"); await hr.fill('textarea[name=summary]', "Short circuit in a sewing line panel, power cut and area cleared.");
  await hr.click('button:has-text("Submit report")'); await hr.waitForSelector('[role=status]:has-text("recorded as Reported")', { timeout: 8000 }); ok("HR report is recorded as Reported", true);
  const id = (await hr.textContent('[role=status]:has-text("recorded as Reported")')).match(/INC-\d+/)[0];
  // others see it within a few seconds
  await gov.waitForSelector(`li[data-feed-id="${id}"]`, { timeout: 12000 }); ok("another viewer's feed shows the new report without reloading", true);
  const li = await gov.locator(`li[data-feed-id="${id}"]`).textContent();
  ok("it is marked NEW and 'not verified', and has no free text", li.includes("NEW") && li.includes("not verified") && !li.includes("Short circuit"));
  await owner.waitForSelector(`li[data-feed-id="${id}"]`, { timeout: 12000 }); ok("owner dashboard feed shows it as the owner's own factory", (await owner.locator(`li[data-feed-id="${id}"]`).textContent()).includes("Your factory"));
  await land.waitForFunction((n) => Number(document.querySelector("dl dd").textContent) > n, before, { timeout: 15000 }); ok("public landing counter went up", true);
  const announced = await land.waitForFunction(() => /new reports? since/.test(document.body.textContent), null, { timeout: 12000 }).then(() => true, () => false); ok("landing announces a new report", announced);
  ok("no page errors", errs.length === 0);
  console.log(out.join("\n")); await b.close(); process.exit(out.some((l) => l.startsWith("FAIL")) ? 1 : 0);
})();
