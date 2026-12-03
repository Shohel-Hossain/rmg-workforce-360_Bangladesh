# Security checklist
Legend: ✅ done and tested · 🟡 partly / needs production config · ⬜ not done

| Control | Status | Notes |
|---|---|---|
| Server-side permission checks | ✅ | middleware + server components + API routes + store functions; unit tested |
| Row Level Security, default deny | ✅ | 35 behavioural checks in `tests/rls` pass on PostgreSQL 16 (Supabase `auth`/`storage` stubbed, see caveat below) |
| Factory data isolation | ✅ | RLS + `access.ts`; tested at both layers |
| Consent-gated cross-factory verification | ✅ | RLS + store; tested |
| Restricted settlement column | ✅ | column privilege revoked; guarded function |
| Append-only audit log | ✅ | trigger + revoked DML; tested |
| Service-role key not in client | ✅ | only referenced in `.env.example`; no code imports it |
| Input validation (Zod) | ✅ | registration, events, grievances, corrections |
| CSV formula injection protection | ✅ | tested |
| Upload validation (type/size/name) | 🟡 | validator + DB constraints exist; upload endpoint not built |
| Security headers | ✅ | X-Frame-Options, nosniff, HSTS, Referrer-Policy, Permissions-Policy. **CSP not set** ⬜ |
| Rate limiting | 🟡 | in-memory per instance; use a shared store in production |
| CSRF | ✅ | Next.js server actions enforce same-origin; cookies are `SameSite=Strict`/`httpOnly` |
| Passwords | ✅ | never stored by the app; Supabase Auth handles hashing |
| Session management | 🟡 | demo cookie is unsigned (demo only, fictional data); production uses Supabase sessions (not wired) |
| MFA for privileged roles | ⬜ | configure in Supabase Auth |
| Dependency audit | 🟡 | `npm audit --omit=dev`: PostCSS (nested in Next, build-time CSS only; no user CSS is processed) and `uuid` via exceljs (we never call uuid with a buffer). No fix without breaking changes; monitor upstream |
| Penetration test / legal review | ⬜ | required before real data |

**RLS test caveat:** tests ran on plain PostgreSQL with a stub of Supabase's `auth.uid()`/`storage`. Re-run `tests/rls/rls_test.sql` (minus the stub file) against a Supabase staging project before relying on it.

**Separation comments:** another factory sees a previous separation only with the worker's consent (`consented_separations()`), never internal notes or settlement, and a disputed comment is withheld. Free-text comments are unmoderated; add legal review, length limits (500 chars set) and an abuse/takedown process before real use.

## NID, photos and documents (phase 4)
- [x] Full NID never stored; last 4 digits and a salted hash only (`src/lib/nid-server.ts`).
- [x] Duplicate NID blocked (app check plus unique partial index, tested).
- [x] Sensitive extras limited to the employing or registering factory and platform admins (`redactWorker`, tested).
- [x] Demo mode stores no images on the server.
- [x] Upload type and size validated; images re-encoded client-side (EXIF dropped).
- [x] Document access log is insert-only, default-deny (tested).
- [ ] Production: set `NID_HASH_SALT` (or use an HMAC key from a secret manager), enable storage encryption at rest, define retention and deletion for documents, add malware scanning, and show a document-view notice to the worker.
- [ ] Production: re-validate file signatures (magic bytes) server-side before storing.

## Live safety feed (phase 5)
- [x] Feed API requires sign-in, is rate-limited, and returns only the reduced fields (tested).
- [x] Unreviewed anonymous worker reports and inspection drafts are hidden from other factories (tested).
- [x] Public pulse returns counts only (tested).
- [ ] Production: back the feed with Supabase Realtime on a security-invoker view; keep the same field list and the same visibility rule in SQL, with an RLS test.
