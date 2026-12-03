const { chromium } = require("playwright");
const B = process.env.BASE_URL || "http://localhost:3000"; // start server with DEMO_ALLOW_ADMIN=true
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }); const out = [];
  const ok = (n, c) => { out.push(`${c ? "PASS" : "FAIL"} ${n}`); };
  async function as(role) { const ctx = await b.newContext(); await ctx.addCookies([{ name: "rmg_demo_role", value: role, url: B }]); return ctx.newPage(); }
  // 1 register worker
  let p = await as("factory_hr_manager"); await p.goto(B + "/workers/new");
  await p.fill('input[name=name]', "Tania Rahman"); await p.fill('input[name=dob]', "1994-03-12"); await p.fill('input[name=phone]', "01755512345");
  await p.selectOption('select[name=district]', "Dhaka"); await p.selectOption('select[name=department]', "Sewing"); await p.fill('input[name=designation]', "Helper");
  await p.click('button:has-text("Register worker")'); await p.waitForSelector('[role=alert]:has-text("consent"), [role=status]', { timeout: 5000 });
  ok("registration without consent is blocked", (await p.textContent("body")).includes("consent is required"));
  await p.check('input[name=consent]'); await p.click('button:has-text("Register worker")'); await p.waitForSelector('[role=status]:has-text("Registered WR-")', { timeout: 5000 });
  ok("registration succeeds with consent", true);
  // 2 duplicate
  await p.reload(); await p.fill('input[name=name]', "Tania Rahmann"); await p.fill('input[name=dob]', "1994-03-12"); await p.fill('input[name=phone]', "01755512345");
  await p.selectOption('select[name=district]', "Dhaka"); await p.selectOption('select[name=department]', "Sewing"); await p.fill('input[name=designation]', "Helper"); await p.check('input[name=consent]');
  await p.click('button:has-text("Register worker")'); await p.waitForSelector('text=Possible duplicates', { timeout: 5000 });
  ok("duplicate detected and offered for human review", true);
  // 3 worker flows
  p = await as("worker"); await p.goto(B + "/grievances");
  await p.fill('textarea[name=description]', "The end date of my last job is wrong."); await p.click('button:has-text("Submit grievance")');
  await p.waitForSelector('[role=status]:has-text("submitted")', { timeout: 5000 }); ok("worker submits grievance", true);
  await p.goto(B + "/portal"); const btn = p.locator('button:has-text("Report an incorrect record")').first(); await btn.click(); await p.waitForTimeout(800);
  ok("dispute marks a record Disputed", (await p.textContent("body")).includes("Disputed"));
  await p.click('button:has-text("Allow")');
  ok("consent request disappears after Allow", await p.waitForFunction(() => !document.body.innerText.includes("asks to verify your employment history"), null, { timeout: 5000 }).then(() => true, () => false));
  await p.fill('input[name=newValue]', "01799999999"); await p.selectOption('select[name=field]', "contact_number"); await p.click('button:has-text("Request correction")');
  await p.waitForSelector('[role=status]:has-text("submitted for review")', { timeout: 5000 }); ok("worker requests correction", true);
  // 4 admin approves
  p = await as("super_admin"); await p.goto(B + "/verification"); const before = await p.locator('button:has-text("Approve")').count();
  await p.locator('button:has-text("Approve")').first().click(); await p.waitForTimeout(800);
  ok("admin approves correction", (await p.locator('button:has-text("Approve")').count()) < before);
  // 5 grievance review
  await p.goto(B + "/grievances"); await p.locator('select[name=status]').first().selectOption("under_review"); await p.locator('button:has-text("Update")').first().click(); await p.waitForTimeout(800);
  ok("reviewer updates grievance", (await p.textContent("body")).includes("Under review"));
  // 6 downloads
  const r = await (await b.newContext({ extraHTTPHeaders: { cookie: "rmg_demo_role=factory_hr_manager" } })).request;
  for (const f of ["csv", "xlsx", "pdf"]) { const res = await r.get(`${B}/api/reports/factory_workforce?format=${f}`); const body = await res.body(); ok(`report ${f} downloads (${body.length} bytes)`, res.status() === 200 && body.length > 200); }
  const ex = await r.get(`${B}/api/export/workers`); ok("workers csv export", ex.status() === 200 && (await ex.text()).includes("worker_id"));
  // 7 qr verify
  p = await as("worker"); await p.goto(B + "/workers/WR-10021/card"); const src = await p.locator("img[alt^='QR']").count(); ok("worker with no employer sees no card and no QR (cards are issued per factory)", src === 0 && (await p.textContent("body")).includes("has not issued"));
  await p.goto(B + "/verify/WR-10021.badbadbadbadbad0"); ok("forged QR token rejected", (await p.textContent("body")).includes("Not recognised"));
  // 8 bangla
  await p.goto(B + "/portal"); await p.click('button:has-text("বাংলা")'); await p.waitForTimeout(800); ok("Bangla UI switches", (await p.textContent("body")).includes("আমার প্রোফাইল"));
  // ---- map, incidents, 3D
  p = await as("factory_hr_manager"); await p.goto(B + "/incidents");
  await p.click('summary:has-text("Report an incident")'); await p.selectOption('select[name=kind]', "blocked_exit"); await p.selectOption('select[name=severity]', "near_miss");
  await p.fill('input[name=date]', "2026-11-20"); await p.fill('textarea[name=summary]', "Stairwell door found locked during shift.");
  await p.click('button:has-text("Submit report")'); await p.waitForSelector('[role=status]:has-text("Reported")', { timeout: 5000 }); ok("factory reports an incident as 'Reported' (not verified)", true);
  await p.goto(B + "/incidents?kind=blocked_exit"); ok("new incident appears for the reporting factory", (await p.textContent("body")).includes("Stairwell door found locked"));
  p = await as("dife_officer"); await p.goto(B + "/incidents?kind=blocked_exit"); ok("inspector sees the factory's report", (await p.textContent("body")).includes("Stairwell door found locked"));
  await p.locator('select[aria-label^="Status of"]').first().selectOption("verified"); await p.locator('button:has-text("Update status")').first().click(); await p.waitForTimeout(1200);
  ok("inspector verifies an incident", (await p.textContent("body")).includes("Verified"));
  await p.goto(B + "/map"); await p.waitForSelector('svg [role=button]', { timeout: 5000 });
  const n = await p.locator('svg [role=button]').count(); ok(`map shows factory clusters (${n})`, n > 5);
  await p.locator('svg [role=button]').first().click(); await p.waitForSelector('text=Factories', { timeout: 3000 }); ok("clicking a cluster opens its detail panel", (await p.textContent("aside[aria-live=polite]")).includes("Declared workers"));
  await p.click('button:has-text("Safety incidents")'); await p.waitForTimeout(400); ok("incident layer shows severity clusters", (await p.locator('svg [role=button]').count()) > 3);
  p = await as("researcher"); await p.goto(B + "/map"); const rb = await p.textContent("body");
  ok("researcher map is aggregate only (no factory names)", !/Ltd\./.test(rb) && rb.includes("district-level aggregates"));
  p = await as("factory_hr_manager"); await p.goto(B + "/map"); ok("factory role cannot open the map", p.url().includes("/forbidden"));
  p = await as("factory_hr_manager"); await p.goto(B + "/factories/F-201/3d"); ok("factory cannot open another factory's 3D view", (await p.textContent("body")).includes("Not found"));
  p = await as("super_admin"); await p.goto(B + "/factories/F-200/3d"); await p.waitForSelector("canvas", { timeout: 15000 }); ok("3D canvas renders", (await p.locator("canvas").count()) === 1);
  await p.click('button[role=tab]:has-text("Sample garment")'); await p.waitForSelector("canvas", { timeout: 15000 }); ok("3D garment tab renders", true);
  p = await as("worker"); await p.goto(B + "/incidents"); ok("worker cannot open incidents", p.url().includes("/forbidden"));
  console.log(out.join("\n")); await b.close();
})().catch((e) => { console.log("E2E ERROR", e.message); process.exit(1); });
