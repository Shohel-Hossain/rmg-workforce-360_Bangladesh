// Phase-7: Bangla screens. Fresh server.
const { chromium } = require("playwright"); const B = process.env.BASE_URL || "http://localhost:3000";
(async () => {
  const b = await chromium.launch(); const out = []; const ok = (n, c) => out.push(`${c ? "PASS" : "FAIL"} ${n}`);
  const ctx = await b.newContext({ viewport: { width: 1200, height: 900 } });
  await ctx.addCookies([{ name: "rmg_demo_role", value: "factory_hr_manager", url: B }, { name: "lang", value: "bn", url: B }]);
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(B + "/factory-dashboard", { waitUntil: "networkidle" }); let t = await p.textContent("body");
  ok("dashboard in Bangla", t.includes("কারখানা ড্যাশবোর্ড") && t.includes("লাইভ নিরাপত্তা ফিড") && t.includes("শ্রমিকের তথ্য: পূর্ণতা"));
  await p.goto(B + "/workers", { waitUntil: "networkidle" }); t = await p.textContent("table"); ok("registry headers in Bangla", t.includes("শ্রমিক আইডি") && t.includes("প্রোফাইল"));
  await p.goto(B + "/workers/new", { waitUntil: "networkidle" }); t = await p.textContent("main form.card");
  ok("register form in Bangla", t.includes("এনআইডি") && t.includes("ঠিকানা") && t.includes("জরুরি যোগাযোগ") && t.includes("রক্তের গ্রুপ"));
  const ids = await (async () => { await p.goto(B + "/workers?status=employed", { waitUntil: "networkidle" }); return p.locator('table a[href^="/workers/WR-"]').evaluateAll((a) => a.map((x) => x.getAttribute("href").split("/")[2])); })();
  let shown = false; for (const id of ids.slice(0, 12)) { await p.goto(B + `/workers/${id}/card`, { waitUntil: "networkidle" }); if (await p.locator("#id-front").count()) { const f = await p.textContent("#id-front"); shown = f.includes("মেয়াদ শেষ") && f.includes("কর্মী পরিচয়পত্র"); break; } }
  ok("ID card labels in Bangla", shown);
  await p.goto(B + "/incidents", { waitUntil: "networkidle" }); t = await p.textContent("main");
  ok("incidents page title and badges in Bangla", t.includes("নিরাপত্তা ও দুর্ঘটনা") && /পর্যালোচনাধীন|প্রতিবেদিত|যাচাইকৃত/.test(t));
  await p.goto(B + "/employment", { waitUntil: "networkidle" }); t = await p.textContent("main"); ok("employment page in Bangla", t.includes("কর্মইতিহাস ও কর্মজীবনচক্র"));
  await p.goto(B + "/separations", { waitUntil: "networkidle" }); t = await p.textContent("main"); ok("separations page in Bangla", t.includes("চাকরি-বিচ্ছেদ ব্যবস্থাপনা"));
  await ctx.addCookies([{ name: "lang", value: "en", url: B }]); await p.goto(B + "/factory-dashboard", { waitUntil: "networkidle" });
  ok("English still works", (await p.textContent("body")).includes("Worker records: completeness"));
  ok("no page errors", errs.length === 0);
  console.log(out.join("\n")); await b.close(); process.exit(out.some((l) => l.startsWith("FAIL")) ? 1 : 0);
})();
