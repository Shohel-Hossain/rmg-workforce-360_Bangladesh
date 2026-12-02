// Phase-2 checks: separation comment, worker reply, admin factories/import, avatars, landing. Run on a freshly started server (DEMO_ALLOW_ADMIN=true).
const { chromium } = require("playwright");
const B = process.env.BASE_URL || "http://localhost:3000";
(async () => {
  const b = await chromium.launch(); const out = []; const ok = (n, c) => out.push(`${c ? "PASS" : "FAIL"} ${n}`);
  async function as(role) { const ctx = await b.newContext(); await ctx.addCookies([{ name: "rmg_demo_role", value: role, url: B }]); return ctx.newPage(); }
  // landing
  let p = await as(""); await p.context().clearCookies(); await p.goto(B + "/", { waitUntil: "networkidle" });
  ok("landing shows worker-owned-record story", (await p.textContent("body")).includes("A worker's career, stitched into one record"));
  ok("landing ID card avatar renders", await p.locator('svg[aria-label="Illustrated demo portrait"]').count() === 1);
  // worker: reply on a separation (the demo worker has history with separations)
  p = await as("worker"); await p.goto(B + "/portal", { waitUntil: "networkidle" });
  const ta = p.locator('textarea[name=reply]').first();
  ok("worker sees a reply box on a separation", await ta.count() === 1);
  await ta.fill("Please note I served the full notice period."); await p.locator('button:has-text("Add reply")').first().click();
  await p.waitForSelector('[role=status]:has-text("reply was added")', { timeout: 5000 }); ok("worker reply saved", true);
  await p.reload({ waitUntil: "networkidle" }); ok("reply shown on portal", (await p.textContent("body")).includes("served the full notice period"));
  // factory HR records a separation with comment, worker sees it
  p = await as("factory_hr_manager"); await p.goto(B + "/separations", { waitUntil: "networkidle" });
  ok("separation form has factory comment", await p.locator('textarea[name=factoryComment]').count() === 1);
  // admin
  p = await as("super_admin"); await p.goto(B + "/admin/factories", { waitUntil: "networkidle" });
  await p.fill('input[name=name]', "E2E Knit Works Ltd"); await p.selectOption('select[name=district]', "Gazipur"); await p.click('button:has-text("Add factory")');
  await p.waitForSelector('[role=status]:has-text("Added E2E Knit Works Ltd")', { timeout: 5000 }); ok("admin adds a factory (pending)", true);
  await p.locator('button:has-text("Import factories")').click(); await p.waitForSelector('[role=status]:has-text("skipped")', { timeout: 5000 });
  ok("factory CSV import reports result", (await p.textContent("body")).includes("1 added"));
  await p.locator('button:has-text("Import workers")').click(); await p.waitForSelector('[role=status]:has-text("Confirm that the workers consented")', { timeout: 5000 });
  ok("worker import blocked without consent attestation", true);
  p = await as("factory_hr_manager"); const r = await p.goto(B + "/admin/factories"); ok("factory role cannot open admin factories", p.url().includes("/forbidden"));
  p = await as("government_admin"); await p.goto(B + "/admin/factories", { waitUntil: "networkidle" }); ok("government admin opens approval view", (await p.textContent("body")).includes("Approve"));
  console.log(out.join("\n")); await b.close(); process.exit(out.some((l) => l.startsWith("FAIL")) ? 1 : 0);
})();
