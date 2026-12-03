import type { AuditEntry, ChangeRequest, EmploymentEvent, Factory, Grievance, Notification, VerificationRequest, Worker, EventType, Verification, Incident, IncidentKind, Severity, IncidentStatus, IncidentSource } from "./types";
import { DISTRICT_DIVISION, DISTRICTS, DISTRICT_COORDS } from "./geo";

/** Deterministic PRNG so demo data is stable between builds and tests. */
export function mulberry32(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const DEMO_BANNER = "DEMO ENVIRONMENT — All records and statistics shown here are fictional.";

const FIRST_F: [string, string][] = [["Shirin", "শিরিন"], ["Nasrin", "নাসরিন"], ["Rina", "রিনা"], ["Salma", "সালমা"], ["Jahanara", "জাহানারা"], ["Moushumi", "মৌসুমী"], ["Rokeya", "রোকেয়া"], ["Fatema", "ফাতেমা"], ["Shapla", "শাপলা"], ["Mitu", "মিতু"]];
const FIRST_M: [string, string][] = [["Rahim", "রহিম"], ["Karim", "করিম"], ["Jalal", "জালাল"], ["Sohel", "সোহেল"], ["Babul", "বাবুল"], ["Anwar", "আনোয়ার"], ["Faruk", "ফারুক"], ["Habib", "হাবিব"], ["Imran", "ইমরান"], ["Liton", "লিটন"]];
const LAST: [string, string][] = [["Ahmed", "আহমেদ"], ["Begum", "বেগম"], ["Khatun", "খাতুন"], ["Hossain", "হোসেন"], ["Mia", "মিয়া"], ["Akter", "আক্তার"], ["Sarker", "সরকার"], ["Islam", "ইসলাম"], ["Uddin", "উদ্দিন"], ["Das", "দাস"]];

export const DEPARTMENTS = ["Sewing", "Cutting", "Finishing", "Quality", "Washing", "Knitting", "Dyeing", "Packing"] as const;
export const DESIGNATIONS: Record<string, string[]> = {
  Sewing: ["Sewing Machine Operator", "Line Supervisor", "Helper"],
  Cutting: ["Cutting Operator", "Cutting Helper"],
  Finishing: ["Iron Operator", "Finishing Operator"],
  Quality: ["Quality Inspector", "Quality Checker"],
  Washing: ["Washing Operator"],
  Knitting: ["Knitting Operator"],
  Dyeing: ["Dyeing Operator"],
  Packing: ["Packing Operator", "Packing Helper"],
};
export const SKILLS = ["Lockstitch Machine", "Overlock Machine", "Flatlock Machine", "Button Attach", "Fabric Cutting", "Quality Inspection", "Pattern Making", "Ironing", "Packing", "Knitting", "Basic Safety", "Line Supervision"];
export const TRAININGS = ["Fire Safety Basics", "Machine Operation Level 1", "Quality Inspection Basics", "Supervisor Skills", "Workplace Rights Awareness"];
export const EDUCATION = ["Primary", "Class 8", "SSC", "HSC", "None recorded"];

const FACTORY_NAMES: [string, string, string][] = [
  ["Example Garments Ltd.", "এক্সাম্পল গার্মেন্টস লিমিটেড", "Gazipur"],
  ["Sample Knitwear Ltd.", "স্যাম্পল নিটওয়্যার লিমিটেড", "Narayanganj"],
  ["Demo Apparels Ltd.", "ডেমো অ্যাপারেলস লিমিটেড", "Savar"],
  ["Fictional Fashions Ltd.", "ফিকশনাল ফ্যাশনস লিমিটেড", "Dhaka"],
  ["Testline Textiles Ltd.", "টেস্টলাইন টেক্সটাইলস লিমিটেড", "Chattogram"],
  ["Placeholder Sweaters Ltd.", "প্লেসহোল্ডার সোয়েটার্স লিমিটেড", "Narsingdi"],
  ["Mockup Denim Ltd.", "মকআপ ডেনিম লিমিটেড", "Gazipur"],
  ["Imaginary Wovens Ltd.", "ইমাজিনারি উভেন্স লিমিটেড", "Cumilla"],
  ["Hypothetical Hosiery Ltd.", "হাইপোথেটিক্যাল হোসিয়ারি লিমিটেড", "Khulna"],
  ["Pilot Outerwear Ltd.", "পাইলট আউটারওয়্যার লিমিটেড", "Dhaka"],
  ["Trial Tailoring Ltd.", "ট্রায়াল টেইলরিং লিমিটেড", "Narayanganj"],
  ["Prototype Fabrics Ltd.", "প্রোটোটাইপ ফেব্রিক্স লিমিটেড", "Rajshahi"],
];

export interface DemoDataset {
  workers: Worker[]; factories: Factory[]; incidents: Incident[]; events: EmploymentEvent[]; grievances: Grievance[];
  audit: AuditEntry[]; notifications: Notification[]; changes: ChangeRequest[]; verifications: VerificationRequest[];
}

const pad = (n: number, w = 2) => String(n).padStart(w, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;


const SEP_COMMENTS: Partial<Record<EventType, string[]>> = {
  resignation: ["Resigned to move back to the home district. Notice period served and handover completed.", "Resigned for family reasons. No outstanding issues recorded.", "Resigned to take up work closer to home."],
  retrenchment: ["Position removed after a reduction in order volume. Notice and dues processed per policy.", "Line closed after a buyer order was cancelled."],
  contract_expiration: ["Fixed-term contract ended on the agreed date."],
  factory_closure: ["Unit closed. All workers on the unit were separated on the same date."],
  termination: ["Terminated after written warnings about attendance.", "Terminated following an attendance review meeting."],
};
function sepComment(t: EventType, disputed: boolean, n: number): string | undefined {
  const pool = SEP_COMMENTS[t]; if (!pool) return undefined;
  if (disputed) return "Terminated after attendance review. The worker disagrees with the stated reason.";
  return n % 4 === 0 ? undefined : pool[n % pool.length];
}
function workerReplyFor(t: EventType, disputed: boolean, n: number): string | undefined {
  if (disputed) return "I was on approved leave on the dates mentioned. I have asked for the record to be reviewed.";
  if (t === "termination" && n % 3 === 0) return "I accept the settlement but the reason given is incomplete.";
  return undefined;
}

export function buildDemoDataset(seed = 360, workerCount = 420): DemoDataset {
  const rnd = mulberry32(seed);
  const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)];
  const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));

  const rnd2 = mulberry32(seed + 1); // separate stream so extra factories / incidents never disturb the worker stream
  const r2 = (a: number, b: number) => a + Math.floor(rnd2() * (b - a + 1));
  const pick2 = <T,>(a: readonly T[]) => a[Math.floor(rnd2() * a.length)];
  const jitter = (n: number, d = 0.1) => Number((n + (rnd2() - 0.5) * 2 * d).toFixed(4));
  const dateIso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
  const makeSafety = (floors: number): Factory["safety"] => ({
    floors, exits: Math.max(2, Math.round(floors / 2) + r2(0, 2)), fireAlarm: rnd2() < 0.9, sprinklers: rnd2() < 0.7,
    lastFireDrill: rnd2() < 0.85 ? dateIso(2026, r2(1, 10), r2(1, 28)) : null,
    lastInspection: rnd2() < 0.8 ? dateIso(r2(2025, 2026), r2(1, 10), r2(1, 28)) : null,
    structuralCertificate: pick2(["valid", "valid", "valid", "expired", "unknown"] as const), verified: false, // declared only
  });
  const baseFactory = (i: number, name: string, nameBn: string, district: string): Factory => {
    const [la, lo] = DISTRICT_COORDS[district]; const floors = r2(3, 9);
    return {
      id: `F-${200 + i}`, code: `FC-${1001 + i}`, name, nameBn, membership: i % 3 === 0 ? "BGMEA" : i % 3 === 1 ? "BKMEA" : "None",
      membershipVerified: false, // never claim verification of real membership in demo
      address: `Plot ${r2(1, 90)}, Demo Industrial Area, ${district}`, district, division: DISTRICT_DIVISION[district],
      type: pick2(["Woven", "Knit", "Sweater", "Denim", "Mixed"]), products: [pick2(["T-shirts", "Trousers", "Jackets", "Polo shirts", "Sweaters"]), pick2(["Shirts", "Hoodies", "Jeans", "Underwear"])],
      declaredWorkers: r2(800, 4500), hrContact: `HR Office (demo) ${pad(i + 1)}`, active: i !== 10, verification: i < 9 ? "verified" : i === 9 ? "pending" : "unverified",
      vacancies: r2(0, 60), lat: jitter(la), lng: jitter(lo), safety: makeSafety(floors),
    };
  };
  const factories: Factory[] = FACTORY_NAMES.map(([name, nameBn, district], i) => baseFactory(i, name, nameBn, district));
  // ~110 more fictional factories concentrated in the real garment belts (Gazipur, Savar/Ashulia, Narayanganj, Dhaka, Chattogram ...).
  const BELT: [string, number][] = [["Gazipur", 24], ["Savar", 20], ["Narayanganj", 16], ["Dhaka", 14], ["Chattogram", 12], ["Narsingdi", 8], ["Cumilla", 4], ["Khulna", 3], ["Tangail", 3], ["Mymensingh", 2], ["Jashore", 2], ["Bogura", 1], ["Rajshahi", 1], ["Sylhet", 1], ["Barishal", 1], ["Rangpur", 1], ["Dinajpur", 1]];
  const beltPool = BELT.flatMap(([d, n]) => Array(n).fill(d) as string[]);
  const W1 = ["Sample", "Demo", "Mockup", "Pilot", "Trial", "Fictional", "Imaginary", "Placeholder", "Prototype", "Hypothetical"];
  const W2 = ["Apparels", "Knitwear", "Denim", "Wovens", "Fashions", "Textiles", "Outerwear", "Sweaters", "Hosiery", "Tailoring"];
  for (let i = FACTORY_NAMES.length; i < 120; i++) factories.push(baseFactory(i, `${W1[i % 10]} ${W2[(i * 3) % 10]} ${String(i).padStart(3, "0")} Ltd.`, `ডেমো কারখানা ${i}`, pick2(beltPool)));

  const pickF = () => (rnd() < 0.8 ? factories[int(0, 11)] : factories[int(12, factories.length - 1)]);
  const workers: Worker[] = [];
  const events: EmploymentEvent[] = [];
  let evSeq = 1;
  const addEv = (e: Omit<EmploymentEvent, "id">) => events.push({ id: `EV-${pad(evSeq++, 5)}`, ...e });

  for (let i = 0; i < workerCount; i++) {
    const female = rnd() < 0.62;
    const [fn, fnBn] = pick(female ? FIRST_F : FIRST_M);
    const [ln, lnBn] = pick(LAST);
    const district = pick(DISTRICTS);
    const dept = pick(DEPARTMENTS);
    const desig = pick(DESIGNATIONS[dept]);
    const expYears = int(0, 14);
    const status = rnd() < 0.72 ? "employed" : rnd() < 0.9 ? "available" : "inactive";
    const verification: Verification = rnd() < 0.7 ? "verified" : rnd() < 0.6 ? "pending" : "unverified";
    const regYear = int(2023, 2026);
    const regMonth = regYear === 2026 ? int(1, 11) : int(1, 12);
    const id = `WR-${100001 + i}`;
    const nSkills = int(1, 4);
    const skills = Array.from(new Set(Array.from({ length: nSkills }, () => pick(SKILLS))));

    // employment history: 1–3 jobs in strict chronological order, never after the demo "today" (2026-11-28)
    const CAP = 2026 * 12 + 10; // month index of Nov 2026 (0-based months)
    const idxToDate = (idx: number) => iso(Math.floor(idx / 12), (idx % 12) + 1, int(1, 28));
    const jobs = int(1, 3);
    let lastFactory: string | null = null;
    let currentFactory: string | null = null;
    // Build the timeline backwards from the most recent job so recent months have realistic activity.
    type Job = { start: number; end: number | null };
    const timeline: Job[] = [];
    let nextEnd: number | null = status === "employed" ? null : CAP - int(0, 36);
    for (let j = jobs - 1; j >= 0; j--) {
      let start: number;
      let end: number | null;
      if (nextEnd === null) { end = null; start = CAP - int(0, 72); }
      else { end = nextEnd; start = end - int(3, 30); }
      start = Math.max(2012 * 12, start);
      if (end !== null) end = Math.max(end, start + 1);
      timeline.unshift({ start, end });
      nextEnd = start - int(1, 6); // previous job ended before this one started
    }
    timeline.forEach((job, j) => {
      const f = pickF();
      addEv({ workerId: id, factoryId: f.id, type: "new_joining", date: idxToDate(job.start), submittedBy: "factory_hr", verification: rnd() < 0.8 ? "verified" : "pending", notified: true });
      if (job.end !== null) {
        const sepType: EventType = pick(["resignation", "resignation", "resignation", "retrenchment", "contract_expiration", "termination", "factory_closure"]);
        const disputed = sepType === "termination" && rnd() < 0.25;
        addEv({
          workerId: id, factoryId: f.id, type: sepType, date: idxToDate(job.end), submittedBy: "factory_hr",
          verification: disputed ? "disputed" : rnd() < 0.8 ? "verified" : "pending", notified: true,
          factoryComment: sepComment(sepType, disputed, Number(id.slice(3)) + j),
          workerReply: workerReplyFor(sepType, disputed, Number(id.slice(3)) + j),
          separationCategory: sepType === "resignation" ? "voluntary_resignation" : sepType === "retrenchment" ? "retrenchment" : sepType === "contract_expiration" ? "contract_expiration" : sepType === "factory_closure" ? "factory_closure" : "termination",
        });
        lastFactory = f.id;
        const nxt = timeline[j + 1];
        if (nxt && rnd() < 0.4) addEv({ workerId: id, factoryId: pickF().id, type: "re_employment", date: idxToDate(nxt.start), submittedBy: "factory_hr", verification: "verified", notified: true });
      } else { currentFactory = f.id; lastFactory = f.id; }
    });
    workers.push({
      id, code: id, name: `${fn} ${ln}`, nameBn: `${fnBn} ${lnBn}`, dob: iso(int(1978, 2005), int(1, 12), int(1, 28)), gender: female ? "female" : "male",
      phone: `+8801000${pad(int(0, 999999), 6)}`, district, division: DISTRICT_DIVISION[district], upazila: `${district} Sadar`,
      address: `House ${int(1, 99)}, Demo Road, ${district}`, education: pick(EDUCATION), skills, jobCategory: "Garment Operative",
      department: dept, designation: desig, experienceYears: expYears, status, verification,
      registeredAt: iso(regYear, regMonth, int(1, 28)), currentFactoryId: status === "employed" ? currentFactory : null, lastFactoryId: lastFactory,
    });
  }
  // Fictional spotlight worker from the specification
  workers[0] = { ...workers[0], id: "WR-10021", code: "WR-10021", name: "Rahim Ahmed", nameBn: "রহিম আহমেদ", designation: "Sewing Machine Operator", department: "Sewing", experienceYears: 6, status: "available", verification: "verified", currentFactoryId: null, lastFactoryId: "F-200", gender: "male" };
  events.forEach((e) => { if (e.workerId === "WR-100001") e.workerId = "WR-10021"; });
  // Phase 4 fields, derived from the id (no rnd() calls, so existing seeded data does not shift). Entirely fictional.
  workers.forEach((w, i) => {
    const n = Number(w.id.replace(/\D/g, "")) + i;
    w.nidLast4 = n % 9 === 0 ? undefined : pad((n * 7919) % 10000, 4);
    w.docs = { photo: n % 5 !== 0, nidFront: n % 4 !== 0, nidBack: n % 4 !== 0 && n % 7 !== 0 };
    if (n % 3 !== 0) { w.fatherName = `Demo Father ${n % 97}`; w.motherName = `Demo Mother ${n % 89}`; }
    if (n % 3 !== 2) w.bloodGroup = (["O+", "A+", "B+", "AB+", "O-", "A-", "B-", "AB-"] as const)[(n * 5) % 8 < 4 ? (n * 5) % 4 : (n * 5) % 8];
    if (w.currentFactoryId && n % 4 !== 1) { const f = factories.find((x) => x.id === w.currentFactoryId); if (f) { const old = n % 6 === 0; w.idCard = { factoryId: f.id, serial: `${f.code}-${w.id.slice(3)}-001`, issuedOn: old ? "2024-11-05" : "2026-03-01", expiresOn: old ? "2025-11-04" : "2027-02-28" }; } }
    if (n % 2 === 0) w.permanentAddress = `Village ${n % 60}, ${w.upazila}, ${w.district}`;
    if (n % 3 !== 1) { w.emergencyName = `Demo Contact ${n % 71}`; w.emergencyRelation = n % 2 ? "Spouse" : "Parent"; w.emergencyPhone = `+8801100${pad(n % 1000000, 6)}`; }
  });

  const grievances: Grievance[] = [];
  const cats = ["incorrect_employment_info", "salary_settlement_issue", "identity_mismatch", "employment_verification_issue", "other"] as const;
  const statuses = ["submitted", "under_review", "info_required", "resolved", "rejected", "appealed"] as const;
  for (let g = 0; g < 18; g++) {
    const w = workers[g * 7 + 1];
    const st = pick(statuses);
    grievances.push({
      id: `GR-${1001 + g}`, workerId: w.id, category: pick(cats), description: "Demo grievance text: the recorded separation date does not match my records.",
      status: st, createdAt: iso(2026, int(5, 11), int(1, 28)), reviewer: st === "submitted" ? null : "Demo Reviewer", resolution: st === "resolved" ? "Record corrected after document review." : null,
      history: [{ at: iso(2026, 9, 1), actor: "worker", status: "submitted", note: "Ticket opened" }, ...(st !== "submitted" ? [{ at: iso(2026, 9, 5), actor: "reviewer", status: st, note: "Status updated" }] : [])],
    });
  }
  const audit: AuditEntry[] = Array.from({ length: 40 }, (_, i) => ({
    id: i + 1, at: `2026-11-${pad(1 + (i % 28))}T${pad(8 + (i % 10))}:${pad(i % 60)}:00+06:00`,
    actor: `demo.user${(i % 6) + 1}`, role: pick(["factory_hr_manager", "super_admin", "government_admin", "factory_hr_executive"] as const),
    action: pick(["worker.view", "worker.export", "event.create", "report.generate", "grievance.update", "login"]), entity: `WR-${100001 + int(0, workerCount - 1)}`,
  }));
  const notifications: Notification[] = [
    { id: "N-1", title: "New worker registration", body: "A demo worker profile was registered.", at: "2026-11-29T10:00:00+06:00", read: false, channel: "in_app", delivery: "delivered" },
    { id: "N-2", title: "Employment verification requested", body: "Example Garments Ltd. requested verification.", at: "2026-11-28T14:20:00+06:00", read: false, channel: "in_app", delivery: "delivered" },
    { id: "N-3", title: "Grievance update", body: "Ticket GR-1003 moved to Under Review.", at: "2026-11-27T09:10:00+06:00", read: true, channel: "in_app", delivery: "delivered" },
    { id: "N-4", title: "Email delivery", body: "Email provider is not configured; message was not sent.", at: "2026-11-26T09:10:00+06:00", read: true, channel: "email", delivery: "not_configured" },
  ];
  const changes: ChangeRequest[] = [
    { id: "CR-1", workerId: "WR-10021", field: "contact_number", oldValue: "+8801000123456", newValue: "+8801000654321", status: "pending" },
    { id: "CR-2", workerId: workers[5].id, field: "name_bn", oldValue: workers[5].nameBn, newValue: workers[5].nameBn + " ", status: "pending" },
  ];
  const verifications: VerificationRequest[] = [
    { id: "VR-1", workerId: "WR-10021", factoryId: "F-201", consent: false, status: "pending", at: "2026-11-25" },
    { id: "VR-2", workerId: workers[9].id, factoryId: "F-203", consent: true, status: "approved", at: "2026-11-20" },
    { id: "VR-3", workerId: workers[12].id, factoryId: "F-202", consent: false, status: "pending", at: "2026-11-22" },
  ];

  // ---- Fictional incidents (separate PRNG). Counts are invented; nothing here describes a real event.
  const KINDS: [IncidentKind, number][] = [["fire", 14], ["electrical", 14], ["machinery", 22], ["chemical", 6], ["structural", 5], ["blocked_exit", 16], ["overcrowding", 8], ["compliance_violation", 15]];
  const kindPool = KINDS.flatMap(([k, n]) => Array(n).fill(k) as IncidentKind[]);
  const SEV: Severity[] = ["near_miss", "near_miss", "near_miss", "minor", "minor", "minor", "minor", "serious", "serious", "critical"];
  const STAT: IncidentStatus[] = ["reported", "under_review", "under_review", "verified", "verified", "closed", "closed", "closed", "disputed"];
  const SRC: IncidentSource[] = ["factory_self_report", "inspection", "inspection", "worker_report"];
  const SUMMARY: Record<IncidentKind, string[]> = {
    fire: ["Small fire reported near a pressing station; extinguished by on-site staff.", "Smoke reported from a storage area; evacuation drill procedure followed."],
    electrical: ["Short circuit reported on a sewing line panel; power isolated.", "Overheated cable reported by a line supervisor."],
    machinery: ["Needle-related hand injury reported on a sewing line.", "Cutting machine guard found missing during a check."],
    chemical: ["Spill reported in a washing area; area cleaned and ventilated.", "Irritation reported after a dye-house chemical transfer."],
    structural: ["Crack observed in a floor slab; engineer inspection requested.", "Vibration concern raised on an upper floor."],
    blocked_exit: ["Fire exit found partially blocked by stored cartons.", "Stairwell door found locked during working hours."],
    overcrowding: ["Floor headcount observed above the declared limit.", "Narrow aisle between lines reported during peak production."],
    compliance_violation: ["Missing fire-drill record reported for the quarter.", "Safety signage not displayed on one floor."],
  };
  const CAUSE = ["Preliminary: equipment maintenance gap", "Preliminary: housekeeping", "Preliminary: wiring age", "Preliminary: training gap", "Under investigation"];
  const incidents: Incident[] = [];
  for (let i = 0; i < 72; i++) {
    const f = factories[i < 24 ? r2(0, 11) : r2(0, factories.length - 1)];
    const kind = pick2(kindPool); let sev = pick2(SEV);
    if (kind === "blocked_exit" || kind === "overcrowding" || kind === "compliance_violation") sev = pick2(["near_miss", "minor", "minor", "serious"] as const);
    const y = r2(2023, 2026), m = y === 2026 ? r2(1, 11) : r2(1, 12); const dt = dateIso(y, m, r2(1, 27));
    const status = pick2(STAT);
    incidents.push({
      id: `INC-${String(i + 1).padStart(4, "0")}`, factoryId: f.id, date: dt, kind, severity: sev, status, source: pick2(SRC), floor: r2(1, f.safety.floors),
      injuries: sev === "near_miss" ? 0 : sev === "minor" ? r2(0, 2) : sev === "serious" ? r2(1, 8) : r2(3, 20),
      fatalities: sev === "critical" ? r2(0, 2) : 0, summary: pick2(SUMMARY[kind]), cause: status === "reported" ? null : pick2(CAUSE),
      remediation: sev === "near_miss" ? [] : [{ item: "Corrective action plan submitted", due: dateIso(2026, r2(9, 12), r2(1, 28)), done: status === "closed" }, { item: "Follow-up inspection", due: dateIso(2026, 12, 15), done: status === "closed" }],
      reply: rnd2() < 0.4 ? "Factory response (demo): corrective steps have been taken and are documented." : null,
    });
  }
  incidents.sort((a, b) => b.date.localeCompare(a.date));
  return { workers, factories, incidents, events, grievances, audit, notifications, changes, verifications };
}
