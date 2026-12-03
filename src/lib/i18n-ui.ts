/** English → Bangla for screen text. Anything missing falls back to the English string, so a gap never breaks a page. Pure module: safe on server and client. */
export type UiLang = "en" | "bn";
const BN: Record<string, string> = {
  // other form labels
  "Category": "ধরন", "Correct value": "সঠিক তথ্য", "Date": "তারিখ", "Describe the issue": "সমস্যাটি লিখুন", "Effective date": "কার্যকর তারিখ", "Event type": "ঘটনার ধরন", "Factory": "কারখানা",
  "Factory comment on this separation (the worker can read, reply to and dispute it)": "এই চাকরি-বিচ্ছেদ নিয়ে কারখানার মন্তব্য (শ্রমিক পড়তে, উত্তর দিতে ও আপত্তি জানাতে পারবেন)",
  "Factual note (internal, no characterisation of conduct)": "তথ্যভিত্তিক নোট (অভ্যন্তরীণ, আচরণ নিয়ে মন্তব্য নয়)", "Fatalities": "মৃত্যু", "Field to correct": "যে তথ্য সংশোধন হবে", "Floor (0 = ground)": "তলা (০ = নিচতলা)",
  "Gender (optional, access-controlled)": "লিঙ্গ (ঐচ্ছিক, নিয়ন্ত্রিত প্রবেশাধিকার)", "Industry experience (years)": "শিল্পে অভিজ্ঞতা (বছর)", "Injuries": "আহত", "Name in Bangla (optional)": "বাংলায় নাম (ঐচ্ছিক)", "Severity": "গুরুত্ব", "Type": "ধরন",
  "What happened (facts only; do not name workers)": "কী ঘটেছিল (শুধু তথ্য; শ্রমিকের নাম লিখবেন না)", "Worker ID to verify": "যাচাইয়ের জন্য শ্রমিক আইডি",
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
