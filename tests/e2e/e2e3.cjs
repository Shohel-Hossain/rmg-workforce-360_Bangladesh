// Phase-4 checks: worker profile fields, uploads, NID masking, dashboard completeness. Run on a freshly started server.
const { chromium } = require("playwright"); const path = require("path");
const B = process.env.BASE_URL || "http://localhost:3000"; const IMG = path.join(__dirname, "sample.png");
(async () => {
  const b = await chromium.launch(); const out = []; const ok = (n, c) => out.push(`${c ? "PASS" : "FAIL"} ${n}`);
  async function as(role) { const ctx = await b.newContext(); await ctx.addCookies([{ name: "rmg_demo_role", value: role, url: B }]); return ctx.newPage(); }
  let p = await as("factory_hr_manager"); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(B + "/workers/new", { waitUntil: "networkidle" });
  ok("form has NID, address, emergency and upload fields", (await p.locator('input[name=nid], input[name=address], input[name=emergencyName], input[type=file]').count()) >= 6);
  const fill = async (nid) => {
    await p.fill('input[name=name]', "Sumi Akter"); await p.fill('input[name=dob]', "1996-05-02"); await p.fill('input[name=phone]', "01766612345");
    await p.selectOption('select[name=district]', "Gazipur"); await p.selectOption('select[name=department]', "Sewing"); await p.fill('input[name=designation]', "Operator");
    await p.fill('input[name=nid]', nid); await p.fill('input[name=fatherName]', "Demo Father"); await p.fill('input[name=motherName]', "Demo Mother");
    await p.fill('input[name=address]', "House 4, Demo Road"); await p.fill('input[name=emergencyName]', "Demo Contact"); await p.fill('input[name=emergencyPhone]', "01911122233");
  };
  await fill("123"); await p.check('input[name=consent]'); await p.click('button:has-text("Register worker")');
  await p.waitForSelector('[role=status]', { timeout: 5000 }); ok("short NID is rejected", (await p.textContent("body")).includes("10, 13 or 17 digits"));
  await p.fill('input[name=nid]', "1996123456789");
  await p.setInputFiles('input[type=file][aria-label^="Profile photo"]', IMG); await p.waitForSelector('img[alt="Profile photo (square crop) preview"]', { timeout: 5000 });
  ok("photo preview appears", true);
  await p.setInputFiles('input[type=file][aria-label="NID card, front"]', IMG); await p.waitForSelector('img[alt="NID card, front preview"]', { timeout: 5000 });
  ok("NID front preview appears", true);
  await p.click('button:has-text("Register worker")'); await p.waitForSelector('[role=status]:has-text("Registered WR-")', { timeout: 8000 });
  const id = (await p.textContent('[role=status]')).match(/WR-\d+/)[0]; ok("registration with profile data succeeds", true);
  await p.goto(B + "/workers/" + id, { waitUntil: "networkidle" }); const t = await p.textContent("body");
  ok("profile shows masked NID only", t.includes("6789") && !t.includes("1996123456789"));
  ok("profile shows parents and emergency contact", t.includes("Demo Father") && t.includes("Demo Contact"));
  ok("profile shows docs flags (photo yes, NID front yes, back no)", t.includes("Yes / No"));
  ok("photo shows from this browser", await p.locator('img[alt^="Worker photo"]').count() >= 1);
  ok("completeness is shown and framed as HR data quality", /\d+% complete/.test(t) && t.includes("not a rating"));
  await p.goto(B + "/workers/new", { waitUntil: "networkidle" }); await fill("1996-1234 56789"); await p.check('input[name=consent]');
  await p.click('button:has-text("Register worker")'); await p.waitForSelector('[role=status]', { timeout: 5000 });
  ok("same NID cannot be registered twice", (await p.textContent("body")).includes("already registered") || (await p.textContent("body")).includes("Possible duplicate"));
  // complete the profile later
  await p.goto(B + "/workers/" + id, { waitUntil: "networkidle" }); await p.click('summary:has-text("Complete this profile")');
  await p.fill('input[name=emergencyName]', "Later Contact"); await p.fill('input[name=emergencyPhone]', "01933344455");
  await p.setInputFiles('input[type=file][aria-label="NID card, back"]', IMG); await p.waitForSelector('img[alt="NID card, back preview"]', { timeout: 5000 });
  await p.click('button:has-text("Save profile")'); await p.waitForSelector('[role=status]:has-text("Profile updated")', { timeout: 8000 });
  await p.reload({ waitUntil: "networkidle" }); ok("profile completed later: contact and NID back saved", (await p.textContent("body")).includes("Later Contact") && (await p.textContent("body")).includes("Yes / Yes"));
  await p.goto(B + "/workers", { waitUntil: "networkidle" }); ok("registry shows a Profile column", (await p.textContent("body")).includes("Profile"));
  await p.goto(B + "/factory-dashboard", { waitUntil: "networkidle" }); const dt = await p.textContent("body");
  ok("dashboard shows completeness KPIs and attention list", dt.includes("Worker records: completeness") && dt.includes("Missing") && dt.includes("NID image missing"));
  const o = await as("factory_hr_manager"); await o.context().addCookies([]); 
  ok("no page errors", errs.length === 0);
  console.log(out.join("\n")); await b.close(); process.exit(out.some((l) => l.startsWith("FAIL")) ? 1 : 0);
})();
