# Implementation report & audit
Date: 2026-12-01 · Scope: phases 1–10 of the master prompt, delivered as a **working demo plus a tested database layer**. It is **not** production-ready.

## Verified results (actually executed)
| Check | Result |
|---|---|
| `tsc --noEmit` (TypeScript 6) | pass |
| `next lint` | no warnings or errors |
| `vitest` (3 files) | 44 / 44 pass |
| `next build` | success, 31 routes + middleware |
| RLS behavioural tests (`npm run test:rls`) | 35 / 35 pass on PostgreSQL 16 (Supabase `auth`/`storage` stubbed) |
| Demo seed loads into real schema | 420 workers, 12 factories, 1,583 events |
| Smoke: 22 pages × 9 roles | 0 server errors; blocked pages return a real 307 |
| Browser E2E (`npm run test:e2e`, Playwright) | 16 / 16 pass: registration, consent, duplicate detection, grievance, dispute, consent grant, correction request/approval, grievance review, CSV/Excel/PDF download, QR card + forged QR, Bangla switch |

## Delivered
- **Database** (`supabase/migrations`): 21 required tables plus `role_permissions`; UUID PKs, FKs, trigram + search indexes, `updated_at` triggers, soft delete, default-deny forced RLS, restricted settlement column, append-only audit log, k-anonymity (<5) aggregate functions, private storage bucket, role seeds, generated fictional demo seed.
- **App**: all 26 requested pages (Employment History and Employment Lifecycle share `/employment`), RBAC for 11 roles enforced in middleware + server components + API + store, worker registry with filters/pagination/CSV export, registration with duplicate detection and mandatory consent, profile with timeline and Verified/Pending/Unverified/Disputed labels, consent-gated cross-factory verification, separations (neutral, disputable), grievances with audit trail/appeal, corrections with admin approval, national + factory analytics computed from records, 10 report types × CSV/Excel/PDF with server-side permission checks, stakeholder portals labelled "proposed", signed QR verification (public page shows minimum data), Bangla/English toggle, privacy policy draft.
- **Guardrails**: no blacklist/score/misconduct field anywhere; DEMO banner and "DEMO DATA" labels; no real BGMEA/BKMEA/DIFE logos, claims or integrations; membership shown as unverified; email/SMS shown as "not configured" and never as sent; demo mode never touches a database; admin roles hidden in demo unless `DEMO_ALLOW_ADMIN=true`.

## Defects found and fixed during audit
1. Demo events were dated up to 2029 and piled up at the cutoff → timelines regenerated chronologically, never in the future; integrity tests added.
2. Registration silently failed when optional gender was left blank (empty string vs enum) → fixed, regression test added.
3. React 19 wiped the whole form on any validation error → forms now submit via a transition and keep input.
4. Blocked pages returned HTTP 200 with a client-side redirect → middleware now returns 307.
5. Public demo allowed anyone to choose or forge a Super Administrator cookie → server-side gate (`DEMO_ALLOW_ADMIN`).
6. TS 6 rejected CSS side-effect import → type declaration added.

## Phase 2 additions: brand, cluster map, safety incidents, 3D
- **Brand**: logo mark (needle + running stitch), favicon, Apple icon, PWA manifest, Open Graph image, redesigned landing page and dark sidebar shell, Bricolage Grotesque / Inter / Noto Sans Bengali (self-hosted, no CDN).
- **Cluster map** (`/map`): 120 fictional factories on an offline Bangladesh outline, grid clustering, filters, zoom/pan, detail panel, accessible table fallback. Researchers and the public landing page get aggregate mode only (no factory names, groups under 5 hidden).
- **Safety and incidents** (`/incidents`): fire, hazard and compliance reports with status (reported / under review / verified / closed / disputed), source, and the factory's right of reply. No safety score, no ranking. A report is not a finding until Verified or Closed. Reviewers: DIFE officer and government admin. Migration `0004_incidents.sql` with RLS.
- **3D view**: illustrative factory building (floors, declared exits, sprinklers, incident markers) and a sample garment, procedural geometry only. Not for safety or engineering decisions. A factory role can open only its own.
- **Tests**: 61 vitest tests pass; RLS suite passes on stubbed Postgres (incl. 11 incident tests); Playwright e2e 29 checks pass on a freshly started server with `DEMO_ALLOW_ADMIN=true` (reusing a server causes duplicate-registration noise). `tsc`, lint and build clean.
- **Honest limits**: all incidents and positions are fictional; no real DIFE/Accord/Alliance data is used or implied; 3D is generated from self-declared figures; the production Supabase repository layer is still unwired; map labels and the new pages are not translated to Bangla beyond nav; WebGL verified only with software rendering.

## Phase 3 additions: photos, separation comments, admin import, new home page
- **Worker photos**: deterministic illustrated avatars (no real people, no external requests) in the registry, profile, ID card and worker portal. Real photos need consent and private storage.
- **Separation comment and worker reply**: the factory records a short factual comment when a worker leaves; the worker can read it, add a reply and dispute it. Migration `0005_separation_comments.sql` adds `factory_comment` / `worker_reply`, `worker_reply_to_separation()` and `consented_separations()`.
- **Policy change (deliberate)**: with the worker's consent, a hiring factory now sees the previous separation category and the previous factory's comment next to the worker's reply. Internal notes and settlement are never shared. While a record is disputed its comment is hidden. Without consent nothing is visible. There is still no blacklist, score or "do not hire" flag. Unit test and 6 RLS tests cover this.
- **Admin factories and import** (`/admin/factories`): add a factory (starts pending, membership never auto-verified), approve, deactivate, CSV import of factories and workers (500 rows max, per-row errors, duplicates skipped not merged, consent attestation required for workers).
- **Home page look v3**: light woven-fabric page, the 3D map inside an embroidery hoop, kantha thread colours (indigo, madder, turmeric, green) for the career journey, feature list rows, dark band for demo roles. Thread line stitches in once on load.
- **Interactive home page**: hover/tap/keyboard-select a district to lift its tower and read its count; EN/বাংলা switch for the hero; a live fictional record walk-through where the visitor adds a reply, disputes a record and allows or denies sharing; stats count up once on scroll (off for reduced-motion). Bangla hero text is a first draft and needs a native-speaker review.
- **3D home page**: extruded Bangladesh map with towers (height = factories per district, k>=5), a spinning sample garment, tilt cards. three.js loads lazily; devices without WebGL, with data-saver or low memory, or with reduced-motion get the static 2D map; a 3D/2D switch is shown. Verified with software WebGL only; test on real phones.
- **Home page** redesigned: worker ID preview, career journey, bento features, fairness commitments.
- **Tests**: 73 vitest, RLS suite incl. new separation tests, e2e 29 (phase 1) + 11 (phase 2, `tests/e2e/e2e2.cjs`) on a fresh server.
- **Known gaps**: the seed SQL does not include comments; demo names and avatar genders can mismatch because names are drawn independently; the comment is free text with no moderation, so a legal and HR review of wording rules is needed before real use.

## NOT done / known gaps (read before relying on this)
**Critical**
1. **Production data layer is not wired.** Pages read from the in-memory demo store. In `production` mode there is no sign-in (`getActor()` returns null). Needed: Supabase Auth session → role/factory/worker scope, and a repository layer that replaces `src/lib/store.ts` + `access.ts` reads/writes with Supabase queries (RLS already enforces scope), plus audit writes via `log_audit`. This is the main remaining work.
2. **Demo state is per server instance and unsigned-cookie based.** On Vercel, visitors may see different instances and resets. Acceptable for fictional data only.

**Features requested but missing or partial**
- Document/photo upload (UI says unavailable; validator and DB constraints exist). Grievance attachments same.
- Map: built (offline Natural Earth outline). Factory positions are fictional and placed near district centres; real positions need verified geocoding.
- Admin panel: factory add / approve / deactivate and CSV import (factories, workers) now exist. Still missing: managing organisations, creating users, editing system settings (read-only; roles are code-defined by design).
- Separation form lacks "mutual separation" and "other/under review" choices (they exist in the DB enum), and UI does not yet expose notice info, supporting docs, review notes or correction history.
- Training records are a table only; no UI to add them. Worker photos are illustrated placeholders generated from the ID; real photo upload (consent, private storage, review) is not built.
- Profile update requests apply only as an approval record; the approved value is not yet written to the worker row in demo mode.
- Worker ID card PDF is via browser print, not generated server-side.
- Bangla translation covers navigation and portal headings only; forms and tables are English.
- Notification email/SMS: interface only; no provider.

**Quality/security not yet verified**
- No CSP header; in-memory rate limiter; no MFA; no malware scan; no penetration test.
- Accessibility not formally audited; responsive layout visually checked on 4 pages at 390 px and 1280 px only; dark mode not visually reviewed.
- RLS tests ran against stubbed Supabase objects; re-run against a real Supabase staging project.
- `npm audit --omit=dev`: 4 advisories (PostCSS nested in Next, build-time only; `uuid` via exceljs, unused code path). Not fixable without breaking changes.
- Legal: privacy policy is a draft for counsel; retention periods are placeholders.

## Suggested next steps (in order)
1. Implement the production repository layer + Supabase Auth; re-run `test:rls` and E2E against staging.
2. Build admin factory/organisation/user management and document upload.
3. Legal review, written authorisations for any stakeholder role, MFA, CSP, pen test.

## Phase 4: worker information, uploads and dashboard completeness

**What HR or an owner can now enter** (registration form, `/workers/new`): name, Bangla name, date of birth, gender (optional), mobile, NID or birth-registration number (10, 13 or 17 digits), father's and mother's names, education, present and permanent address, upazila, emergency contact (name, relation, mobile), how wages are paid (cash, bank or mobile banking; no account numbers), a profile photo (square crop in the browser) and NID card front and back images.

**Deliberately not collected:** religion, marital status, blood group, salary, bank or wallet numbers, fingerprints. They are not needed to identify a worker or run the employment record.

**Privacy decisions**
- The full NID is never kept. Only the last 4 digits (display) and a salted SHA-256 hash (duplicate detection) are stored. A second registration with the same NID is blocked. In production set `NID_HASH_SALT`.
- Demo mode stores no image on the server (the demo is shared and public). The photo stays in the browser that added it (sessionStorage); NID images are validated (type, size) and discarded, and only a yes/no flag is kept. This is stated on the form.
- Phone photos are re-encoded in the browser, which drops EXIF and location data, and are resized so uploads stay small.
- Only the factory that employs or registered a worker sees NID digits, parents, emergency contact, wage method and document flags. A factory that only holds a consent-based check does not. The hash is never shown to anyone.
- Profile completeness is a data-quality aid for HR. It is not a score about the worker, is not shown to other factories and is not used in verification or hiring.

**Dashboard:** `/factory-dashboard` now shows average completeness, counts for no photo, missing NID image, missing NID number and no emergency contact, and a list of the 12 least complete records with what is missing. The registry has a Profile column.

**Production design** (`supabase/migrations/0006_worker_profile_documents.sql`): new columns on `workers`, a unique partial index on `nid_hash`, a document type constraint, and an insert-only `worker_document_access_log` under forced RLS with no direct policies (written by a security-definer function). Images go to the private `worker-documents` bucket (0002) and are read through short-lived signed URLs. **Not built:** the live Supabase upload and signed-URL code, virus scanning, and encryption-key management. Those need a real project.

**Verification run on this build:** tsc and lint clean; 83 unit tests; RLS suite (including NID uniqueness and the access log); production build; e2e 29, 17 and 14 checks on fresh servers.

**Phase 4b: complete a profile later.** On a worker profile, HR of the employing or registering factory can open "Complete this profile" and add a missing NID number, parents, addresses, emergency contact, photo or NID images. Blank fields keep stored values; a taken NID is refused; the change is audit-logged. Verified: 85 unit tests, lint, build, e2e3 (15 checks) on a fresh server.

## Phase 5: live safety feed and landing control room

**Live feed.** Signed-in factory roles (owner, HR) and reviewers see a live safety feed on `/incidents` and `/factory-dashboard`. When any factory files a report it appears for the others within about 5 seconds (polling `/api/incidents/feed`), marked NEW, with its status.

**What other factories see:** factory name, district, type, severity, date, status and whether the factory replied. Not the free-text summary, not injury or fatality counts, not worker detail. Every item shows its status, and a report is never presented as a finding before it is verified. Anonymous worker reports and inspection drafts that nobody has reviewed are not shown to other factories (the owning factory and reviewers still see them). Researchers and workers get no feed.

**Landing page.** A new "control room" band shows a rotating 3D factory with one marker per open report and live aggregate counts from `/api/public/pulse` (counts only: no factory, place or text). It falls back to counts alone when WebGL is unavailable, on data-saver, on low memory, and under reduced motion the model does not auto-rotate.

**Honest limits.**
- Demo "live" is polling against the in-memory store. On Vercel, serverless instances do not share memory, so two visitors may hit different instances and not see each other's new demo reports. It is reliable on one instance (local, or a single long-running server). Production should use Supabase Realtime on a view with the same fields; that is not built.
- The 3D factory on the landing page is illustrative and not any real building.

**Verified on this build:** tsc and lint clean; 90 unit tests; RLS suite; production build; e2e 29, 17, 15 and 13 checks on fresh servers (e2e4 covers the live feed with three signed-in viewers and the landing counter). Screenshots of the control room checked in light, dark and phone width with no horizontal overflow.

## Phase 6: factory ID cards

Each factory issues worker ID cards in its own name (`/workers/[id]/card`). The front carries the factory name and a per-factory accent colour, the worker's photo, name (and Bangla name), designation, department, worker ID, a valid-until date, the card number and, only if recorded, the blood group. The back carries the factory's return address, the emergency contact (if recorded), issue and expiry dates, a QR code that checks the card status, and a fine-print line that the card is not a government ID. CR80 proportions, print stylesheet hides the app chrome.

**Rules.** Only HR of the factory that currently employs the worker can issue a card, for 6, 12 or 24 months; a new card replaces the old one and the issue is audit-logged. A card issued by a previous employer shows NOT VALID once the worker moves, and an expired card shows EXPIRED. A factory that holds only a consent-based check cannot see or print the card. The public QR page shows only the first name, the verification label and whether the card is valid, with no factory, contact or history.

**Blood group** is optional, entered at registration or when completing a profile, visible to the employing factory, admins and the worker, never in the registry list, and printed on the card only when entered. It is health information: collect it only with the worker's agreement, and review it under your data-protection rules before production use.

**Not built:** card design editing per factory (logo upload, colours), batch printing, and a lost-card flow. The accent colour comes from a fixed palette by factory ID.

**Verified:** 98 unit tests, e2e5 (10 checks) on a fresh server, screenshot of the card checked.

## Phase 7: Bangla screens

A language toggle already switched the navigation. The main working screens now follow it too: factory dashboard (figures, completeness, quick links), worker registry headers, the registration and profile forms (every field label and section heading), the ID card (front and back labels and stamps), the live safety feed and the print button. Implementation: `src/lib/i18n-ui.ts` (English to Bangla by string, falls back to English so a gap never breaks a page) and `LangProvider` in the app layout for client components. A unit test fails if any form label or heading lacks a Bangla translation.

**Not translated yet:** the other pages (incidents list and detail, employment, separations, grievances, analytics, admin, reports, privacy, help), server-side validation messages, and status and category names (for example "Resignation", "Verified"). The landing page has its own earlier Bangla toggle for the hero text only. The Bangla wording was written by me and has not been reviewed by a native-speaking translator or a labour-law specialist; have it reviewed before real use.

**Verified:** 101 unit tests, e2e6 (6 checks) plus all earlier e2e suites on fresh servers, RLS suite, tsc and lint clean.

**Phase 7b: Bangla across the app.** A shared `T` component (and `Th` for table headers) now translates every fixed page title, description, statistic label, table header, empty-state message, verification status, incident severity, status and type badge on every signed-in screen. A unit test scans `src/app` and fails if any of these 104 fixed strings lacks a Bangla translation.

**Still English:** text inside the body of pages that is composed from data (for example sentences with counts), the incident and grievance detail text written by users (by design, it stays in the language it was written), server-side validation messages, separation category names inside forms, the privacy and help documents, and the landing page body below the hero. The Bangla wording is machine-assisted and not reviewed by a native translator or labour-law specialist.

**Verified:** 102 unit tests, e2e 29, 17, 15, 13, 10 and 9 checks on fresh servers, RLS suite, tsc and lint clean.

## Phase 8: more interactive landing page

Two new interactive sections: (1) "Every factory prints its own ID": pick one of three fictional factories and the same fictional worker's ID card is re-printed in that factory's name and colour; click the card to turn it over (CSS 3D flip, no animation under reduced motion). (2) "Four seats, one platform": a keyboard-operable tab set (arrow keys) showing what a worker, factory HR, inspector and researcher can and cannot see, matching the rules enforced in the app. Both use fictional data and no network calls.

**Verified:** e2e7 (11 checks: factory switch, card flip, tabs, arrow keys, no overflow at desktop and phone width, no page errors); screenshots checked in light, dark and phone width; all earlier suites still pass.

## Phase 8b: new hero map

The landing-page 3D map was redrawn: the real outline filled as a halftone of small discs (clipped to the outline with point-in-polygon), a bright coastline, slim glowing beams with a pulsing base ring where factories cluster (height still equals the number of factories in a district; districts with fewer than 5 stay hidden), and a camera pulled back so the whole country fits the hoop. Light and dark screenshots checked.

**Bug found and fixed while testing:** the live "new reports since you opened this page" count on the landing page could show nothing, because a React state updater read a ref that had already been updated. It now computes the difference first. The e2e checks for it and for ID-card issuing were made to wait properly and retry once if a click lands before the page has hydrated (a test-timing issue, not an app fault).

**Verified:** tsc, lint, 102 unit tests, RLS suite, e2e 29, 17, 15, 13, 10, 9 and 11 checks on fresh servers.
