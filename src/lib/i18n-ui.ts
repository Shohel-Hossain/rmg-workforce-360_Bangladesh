/** English → Bangla for screen text. Anything missing falls back to the English string, so a gap never breaks a page. Pure module: safe on server and client. */
export type UiLang = "en" | "bn";
const BN: Record<string, string> = {
  // other form labels
  "Category": "ধরন", "Correct value": "সঠিক তথ্য", "Date": "তারিখ", "Describe the issue": "সমস্যাটি লিখুন", "Effective date": "কার্যকর তারিখ", "Event type": "ঘটনার ধরন", "Factory": "কারখানা",
  "Factory comment on this separation (the worker can read, reply to and dispute it)": "এই চাকরি-বিচ্ছেদ নিয়ে কারখানার মন্তব্য (শ্রমিক পড়তে, উত্তর দিতে ও আপত্তি জানাতে পারবেন)",
  "Factual note (internal, no characterisation of conduct)": "তথ্যভিত্তিক নোট (অভ্যন্তরীণ, আচরণ নিয়ে মন্তব্য নয়)", "Fatalities": "মৃত্যু", "Field to correct": "যে তথ্য সংশোধন হবে", "Floor (0 = ground)": "তলা (০ = নিচতলা)",
  "Gender (optional, access-controlled)": "লিঙ্গ (ঐচ্ছিক, নিয়ন্ত্রিত প্রবেশাধিকার)", "Industry experience (years)": "শিল্পে অভিজ্ঞতা (বছর)", "Injuries": "আহত", "Name in Bangla (optional)": "বাংলায় নাম (ঐচ্ছিক)", "Severity": "গুরুত্ব", "Type": "ধরন",
  "What happened (facts only; do not name workers)": "কী ঘটেছিল (শুধু তথ্য; শ্রমিকের নাম লিখবেন না)", "Worker ID to verify": "যাচাইয়ের জন্য শ্রমিক আইডি",
  // page titles and descriptions
  "Audit Logs": "অডিট লগ", "Append-only record of access and changes. Most recent first.": "প্রবেশ ও পরিবর্তনের যোগ-শুধু রেকর্ড। সর্বশেষ আগে।",
  "Employment History & Lifecycle": "কর্মইতিহাস ও কর্মজীবনচক্র", "Most recent 60 events in your scope.": "আপনার আওতার সর্বশেষ ৬০টি ঘটনা।",
  "Factories & Import": "কারখানা ও ইমপোর্ট", "Factory Directory": "কারখানার তালিকা", "Factory analytics": "কারখানা বিশ্লেষণ", "Scoped to your factory.": "শুধু আপনার কারখানার জন্য।",
  "Garment cluster map": "গার্মেন্টস ক্লাস্টার ম্যাপ", "Where factories are concentrated across Bangladesh, with a safety incident layer.": "বাংলাদেশে কারখানা কোথায় কোথায় ঘন, সঙ্গে নিরাপত্তা ঘটনার স্তর।",
  "District-level aggregates. Groups under 5 are hidden.": "জেলাভিত্তিক সমষ্টি। ৫-এর কম সংখ্যার গোষ্ঠী লুকানো।",
  "Grievances & Disputes": "অভিযোগ ও বিরোধ", "Review queue. Complainant details are visible only to authorised reviewers.": "পর্যালোচনা তালিকা। অভিযোগকারীর তথ্য শুধু অনুমোদিত পর্যালোচক দেখতে পান।", "Submit and track your grievances.": "আপনার অভিযোগ জমা দিন ও অনুসরণ করুন।",
  "National Analytics": "জাতীয় বিশ্লেষণ", "Aggregated, anonymised statistics. Groups smaller than 5 are hidden to protect privacy.": "সমষ্টিগত, পরিচয়হীন পরিসংখ্যান। গোপনীয়তার জন্য ৫-এর কম সংখ্যার গোষ্ঠী লুকানো।",
  "National Dashboard": "জাতীয় ড্যাশবোর্ড", "All figures are calculated from the records in the database. In this demo they are fictional.": "সব সংখ্যা ডেটাবেসের তথ্য থেকে হিসাব করা। এই ডেমোতে সবই কাল্পনিক।",
  "Notifications": "বিজ্ঞপ্তি", "Reports": "প্রতিবেদন", "Download as CSV, Excel or PDF. Permissions are checked on the server for every download.": "CSV, এক্সেল বা PDF হিসেবে নামান। প্রতিটি ডাউনলোডে সার্ভারে অনুমতি যাচাই হয়।",
  "Role & Permission Management": "ভূমিকা ও অনুমতি ব্যবস্থাপনা", "Effective permission matrix enforced on the server and mirrored by database RLS.": "কার্যকর অনুমতি তালিকা সার্ভারে প্রয়োগ হয় এবং ডেটাবেস RLS-এ প্রতিফলিত।",
  "Fires, electrical and machinery incidents, structural and chemical concerns, unsafe conditions and compliance reports.": "অগ্নিকাণ্ড, বৈদ্যুতিক ও যন্ত্রের দুর্ঘটনা, কাঠামো ও রাসায়নিক উদ্বেগ, অনিরাপদ অবস্থা এবং বিধি-লঙ্ঘনের প্রতিবেদন।",
  "Separation Management": "চাকরি-বিচ্ছেদ ব্যবস্থাপনা", "Voluntary resignation, retrenchment, termination, contract expiration, factory closure, mutual separation, other.": "স্বেচ্ছায় পদত্যাগ, ছাঁটাই, চাকরিচ্যুতি, চুক্তির মেয়াদ শেষ, কারখানা বন্ধ, পারস্পরিক সম্মতিতে বিচ্ছেদ, অন্যান্য।",
  "Settings": "সেটিংস", "Stakeholder Portals": "অংশীজন পোর্টাল", "Proposed portals for industry and government organisations.": "শিল্প ও সরকারি প্রতিষ্ঠানের জন্য প্রস্তাবিত পোর্টাল।",
  "User Management": "ব্যবহারকারী ব্যবস্থাপনা", "Accounts, role assignment and factory/organisation scope.": "অ্যাকাউন্ট, ভূমিকা নির্ধারণ এবং কারখানা/প্রতিষ্ঠানের আওতা।",
  "Verification Center": "যাচাই কেন্দ্র", "Employment-history verification, profile verification and data-correction approvals.": "কর্মইতিহাস যাচাই, প্রোফাইল যাচাই এবং তথ্য সংশোধনের অনুমোদন।",
  "Worker Registration": "শ্রমিক নিবন্ধন", "A unique Worker ID (WR-######) is assigned automatically. National ID and biometrics are never used as identifiers.": "একটি অনন্য শ্রমিক আইডি (WR-######) নিজে থেকে দেওয়া হয়। জাতীয় পরিচয়পত্র ও বায়োমেট্রিক কখনও শনাক্তকারী হিসেবে ব্যবহার হয় না।",
  // stat labels
  "Active disputes": "চলমান বিরোধ", "Available for employment": "কাজের জন্য প্রস্তুত", "Factories in scope": "আওতাভুক্ত কারখানা", "Factories": "কারখানা", "Factory closures": "কারখানা বন্ধ", "Joinings recorded": "যোগদান নথিভুক্ত",
  "Multi-factory workers": "একাধিক কারখানায় কাজ করেছেন", "Not yet closed": "এখনও বন্ধ হয়নি", "Open disputes": "খোলা বিরোধ", "Pending verification": "যাচাই অপেক্ষমাণ", "Re-employment rate": "পুনর্নিয়োগের হার",
  "Records in your scope": "আপনার আওতার তথ্য", "Registered factories": "নিবন্ধিত কারখানা", "Registered workers": "নিবন্ধিত শ্রমিক", "Resignation records": "পদত্যাগের তথ্য", "Retrenchment records": "ছাঁটাইয়ের তথ্য",
  "Serious or critical": "গুরুতর বা সংকটজনক", "Total separations": "মোট চাকরি-বিচ্ছেদ", "Training need: safety": "প্রশিক্ষণের প্রয়োজন: নিরাপত্তা", "Verified": "যাচাইকৃত", "Workers on record": "নথিভুক্ত শ্রমিক",
  // empty states
  "No employment records visible": "কোনো কর্মসংস্থানের তথ্য দেখা যাচ্ছে না", "Records from other factories are shown only after the worker consents to verification.": "অন্য কারখানার তথ্য শ্রমিক যাচাইয়ে সম্মতি দেওয়ার পরই দেখানো হয়।",
  "No grievances": "কোনো অভিযোগ নেই", "No notifications": "কোনো বিজ্ঞপ্তি নেই", "No records match": "কোনো তথ্য মেলেনি", "Change the filters, or you may not have access to incidents for other factories.": "ফিল্টার বদলান, অথবা অন্য কারখানার ঘটনা দেখার অনুমতি আপনার নাও থাকতে পারে।",
  "No workers found": "কোনো শ্রমিক পাওয়া যায়নি", "Try changing the filters. You only see workers you are authorised to access.": "ফিল্টার বদলে দেখুন। আপনি শুধু অনুমোদিত শ্রমিকদের দেখতে পান।",
  // table headers
  "Action": "কাজ", "Active": "সক্রিয়", "Actor": "কে করেছেন", "Approval": "অনুমোদন", "Declared workers": "ঘোষিত শ্রমিক", "Demo account": "ডেমো অ্যাকাউন্ট", "Dispute": "বিরোধ", "Entity": "বিষয়", "Event": "ঘটনা",
  "Factory comment": "কারখানার মন্তব্য", "ID": "আইডি", "Incidents": "ঘটনা", "Location": "স্থান", "Membership (declared)": "সদস্যপদ (ঘোষিত)", "Permission": "অনুমতি", "Request": "অনুরোধ", "Requesting factory": "অনুরোধকারী কারখানা",
  "Role": "ভূমিকা", "Scope": "আওতা", "Time": "সময়", "Worker consent": "শ্রমিকের সম্মতি", "Worker notified": "শ্রমিককে জানানো হয়েছে", "Worker reply": "শ্রমিকের উত্তর",
  // statuses and incident labels
  "Pending": "অপেক্ষমাণ", "Unverified": "অযাচাইকৃত", "Disputed": "আপত্তিযুক্ত", "Rejected": "প্রত্যাখ্যাত",
  "Near miss": "অল্পের জন্য রক্ষা", "Minor": "সামান্য", "Serious": "গুরুতর", "Critical": "সংকটজনক",
  "Reported · not verified": "প্রতিবেদিত · যাচাই হয়নি", "Under review": "পর্যালোচনাধীন", "Closed": "বন্ধ", "Disputed by factory": "কারখানা আপত্তি জানিয়েছে",
  "Fire": "অগ্নিকাণ্ড", "Structural": "কাঠামোগত", "Machinery": "যন্ত্রপাতি", "Chemical": "রাসায়নিক", "Electrical": "বৈদ্যুতিক", "Blocked exit": "বন্ধ বহির্গমন পথ", "Overcrowding": "অতিরিক্ত ভিড়", "Compliance report": "বিধি-লঙ্ঘনের প্রতিবেদন",
  // factory dashboard
  "Factory Dashboard": "কারখানা ড্যাশবোর্ড",
  "You can see and manage only your own factory's authorised records.": "আপনি শুধু নিজের কারখানার অনুমোদিত তথ্য দেখতে ও পরিচালনা করতে পারবেন।",
  "DEMO DATA": "ডেমো তথ্য", "fictional factory.": "কাল্পনিক কারখানা।",
  "Registered workers (on record)": "নিবন্ধিত শ্রমিক", "Currently employed": "বর্তমানে কর্মরত", "New joinings": "নতুন যোগদান", "Resignations": "পদত্যাগ",
  "Retrenchments": "ছাঁটাই", "Terminations": "চাকরিচ্যুতি", "Vacancies (declared)": "শূন্য পদ (ঘোষিত)", "Pending verification requests": "অপেক্ষমাণ যাচাই অনুরোধ",
  "Worker records: completeness": "শ্রমিকের তথ্য: পূর্ণতা", "Register worker": "শ্রমিক নিবন্ধন করুন",
  "Covers workers employed at or registered by your factory. A data-quality aid for HR: it is not a rating of any worker and other factories never see it.": "আপনার কারখানায় কর্মরত বা আপনার নিবন্ধিত শ্রমিকদের জন্য। এটি এইচআরের তথ্যমান সহায়ক, কোনো শ্রমিকের রেটিং নয়, এবং অন্য কারখানা এটি দেখে না।",
  "Fully complete": "সম্পূর্ণ", "No photo": "ছবি নেই", "NID image missing": "এনআইডি ছবি নেই", "NID number missing": "এনআইডি নম্বর নেই", "No emergency contact": "জরুরি যোগাযোগ নেই",
  "Worker": "শ্রমিক", "Complete": "পূর্ণতা", "Missing": "যা নেই",
  "Record employment event": "কর্মসংস্থান ঘটনা লিখুন", "Safety & incidents": "নিরাপত্তা ও দুর্ঘটনা", "3D building view": "৩ডি ভবন দেখুন", "Separations": "চাকরি-বিচ্ছেদ", "Verification requests": "যাচাই অনুরোধ",
  // registry
  "Worker Registry": "শ্রমিক নিবন্ধন", "Worker ID": "শ্রমিক আইডি", "Name": "নাম", "Designation": "পদবি", "District": "জেলা", "Status": "অবস্থা", "Verification": "যাচাই", "Profile": "প্রোফাইল",
  // forms
  "Identity": "পরিচয়", "Address": "ঠিকানা", "Emergency contact and pay": "জরুরি যোগাযোগ ও মজুরি", "Photo and documents": "ছবি ও নথি",
  "Full name": "পূর্ণ নাম", "Name (Bangla)": "নাম (বাংলা)", "Date of birth": "জন্ম তারিখ", "Gender": "লিঙ্গ", "Mobile number": "মোবাইল নম্বর", "Department": "বিভাগ", "Years of experience": "অভিজ্ঞতা (বছর)",
  "NID or birth registration number (10, 13 or 17 digits)": "এনআইডি বা জন্মনিবন্ধন নম্বর (১০, ১৩ বা ১৭ সংখ্যা)", "NID or birth registration number": "এনআইডি বা জন্মনিবন্ধন নম্বর",
  "Education": "শিক্ষাগত যোগ্যতা", "Father's name": "পিতার নাম", "Mother's name": "মাতার নাম", "Blood group (optional, printed on the ID card)": "রক্তের গ্রুপ (ঐচ্ছিক, আইডি কার্ডে ছাপা হবে)",
  "Present address (house, village or area)": "বর্তমান ঠিকানা (বাড়ি, গ্রাম বা এলাকা)", "Present address": "বর্তমান ঠিকানা", "Upazila / thana": "উপজেলা / থানা", "Permanent address": "স্থায়ী ঠিকানা",
  "Emergency contact name": "জরুরি যোগাযোগের নাম", "Relation": "সম্পর্ক", "Emergency contact mobile": "জরুরি যোগাযোগের মোবাইল",
  "How wages are paid (no account numbers are collected here)": "মজুরি কীভাবে দেওয়া হয় (এখানে কোনো অ্যাকাউন্ট নম্বর নেওয়া হয় না)",
  "Profile photo (square crop)": "প্রোফাইল ছবি (বর্গাকারে কাটা)", "Profile photo": "প্রোফাইল ছবি", "NID card, front": "এনআইডি কার্ড, সামনে", "NID card, back": "এনআইডি কার্ড, পিছনে", "Remove": "সরান",
  "Save profile": "প্রোফাইল সংরক্ষণ", "Saving…": "সংরক্ষণ হচ্ছে…", "Valid for": "মেয়াদ", "Issue ID card": "আইডি কার্ড দিন", "Issue a new card": "নতুন কার্ড দিন", "Issuing…": "দেওয়া হচ্ছে…",
  // live feed
  "Live safety feed": "লাইভ নিরাপত্তা ফিড", "Loading…": "লোড হচ্ছে…", "Paused": "থামানো", "Connection lost. Retrying.": "সংযোগ নেই। আবার চেষ্টা চলছে।", "No reports yet.": "এখনও কোনো প্রতিবেদন নেই।",
  "Reports across factories appear here within seconds. Each shows its status: a report is not a finding until it is verified, and the factory can reply. Anonymous worker reports stay private until a reviewer has looked at them. Demo data is fictional.": "কারখানাগুলোর প্রতিবেদন কয়েক সেকেন্ডের মধ্যে এখানে আসে। প্রতিটিতে অবস্থা দেখানো আছে: যাচাই না হওয়া পর্যন্ত কোনো প্রতিবেদন সিদ্ধান্ত নয়, এবং কারখানা উত্তর দিতে পারে। নামহীন শ্রমিক প্রতিবেদন পর্যালোচক দেখার আগ পর্যন্ত গোপন থাকে। ডেমো তথ্য কাল্পনিক।",
  "Your factory": "আপনার কারখানা", "NEW": "নতুন", "Open": "খুলুন",
  // id card
  "Employee ID": "কর্মী পরিচয়পত্র", "department": "বিভাগ", "Valid until": "মেয়াদ শেষ", "Blood group": "রক্তের গ্রুপ", "Card no.": "কার্ড নম্বর",
  "If found, return to": "পাওয়া গেলে ফেরত দিন", "Emergency contact": "জরুরি যোগাযোগ", "Scan to check status": "অবস্থা দেখতে স্ক্যান করুন", "Print card": "কার্ড প্রিন্ট",
  "Expired": "মেয়াদোত্তীর্ণ", "Not valid": "অবৈধ", "Issued": "ইস্যু",
};
export const tx = (lang: UiLang, en: string) => (lang === "bn" ? BN[en] ?? en : en);
