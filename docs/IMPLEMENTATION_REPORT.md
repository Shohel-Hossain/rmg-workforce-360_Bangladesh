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
