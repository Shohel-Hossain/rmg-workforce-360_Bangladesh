# Vercel deployment
**Demo deployment (no database):** import the repo into Vercel, framework = Next.js, no environment variables needed. Leave `DEMO_ALLOW_ADMIN` unset. Demo data resets whenever a serverless instance restarts, and different instances hold different in-memory state, so demo writes are best-effort and not shared between visitors.

**Production:** do not deploy production mode until the production data layer is implemented and the checklists in SECURITY_CHECKLIST.md and PRODUCTION_READINESS.md are signed off.

Build command `npm run build`, install `npm install`, Node 20+. Security headers are set in `next.config.mjs`. The in-memory rate limiter is per-instance; use Upstash/Redis or Vercel's WAF rate limiting in production.
