# Supabase setup
1. Create a Supabase project (choose a region close to users; confirm data-residency requirements with counsel).
2. Run migrations in order in the SQL editor or with the Supabase CLI: `supabase/migrations/0001_schema.sql`, `0002_rls.sql`, `0003_seed_roles.sql`.
3. **Staging only**: load fictional data with `supabase/seed.sql` (regenerate: `npm run seed:generate`). Never load it into production.
4. Auth → enable email+password, **require MFA for admin and DIFE/association roles**, set password policy, configure SMTP (password-reset emails do not work until you do).
5. Create the first Super Administrator: sign up a user, then insert into `public.users` and `public.user_roles` (role `super_admin`) using the SQL editor. Do not create roles through the client.
6. Storage: the migration creates the private `worker-documents` bucket (5 MB limit; PDF/JPEG/PNG). Objects are stored under `<worker_uuid>/...`.
7. Environment (Vercel → Project Settings → Environment Variables):
   `NEXT_PUBLIC_APP_MODE=production`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server only, never `NEXT_PUBLIC_`), `QR_SIGNING_SECRET` (long random).
8. Enable daily backups + point-in-time recovery (Pro plan) and test a restore (see PRODUCTION_READINESS).

## IMPORTANT: what is not wired yet
The database layer (schema, RLS, aggregates, storage policies) is complete and tested. The **application pages still read from the in-memory demo store**; in `production` mode `getActor()` returns null, so nobody can sign in. The remaining integration work is described in IMPLEMENTATION_REPORT.md ("Production data layer").

## Run order and phase 4 additions
Apply migrations in order in the Supabase SQL editor: `0001_schema`, `0002_rls`, `0003_seed_roles`, `0004_incidents`, `0005_separation_comments`, `0006_worker_profile_documents`. The `worker-documents` bucket is created private in 0002. Set `NID_HASH_SALT` in Vercel with the other variables.

**Status, stated plainly:** the database schema, RLS and policies are written and tested on local PostgreSQL. The app screens still read from the in-memory demo store. Connecting every screen to Supabase (auth, queries, signed-URL uploads) is not done and has not been tested against a live Supabase project.
