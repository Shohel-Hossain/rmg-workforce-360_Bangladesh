# Real product-e jaoar steps (Banglish)

Ekhon site ta demo. Real product-er jonno tomar ekta Supabase project lagbe. Ami tomar hoye account khulte pari na, tai ei kaj-gulo tomake korte hobe. Tarpor amake 2ta value dao, baki code ami lekhbo ar test korbo.

## 1. Supabase project banao (5 minute)
1. supabase.com e jao, GitHub diye Sign in koro.
2. **New project** click koro. Name: `rmg-workforce-360`. Database password ekta shokto password dao ar kothao likhe rakho. Region: **Singapore** (Bangladesh-er kachhe).
3. Project ready hole bam pashe **Project Settings → API** te jao.

## 2. Amake dao (secret na)
- **Project URL** (`https://xxxx.supabase.co`)
- **anon public key** (lomba key, `anon` lekha)

`service_role` key kothao chat-e ba GitHub-e dibe na. Oti shudhu Vercel-e boshabe (step 4).

## 3. Database toiri koro
Supabase-e bam pashe **SQL Editor → New query**. Repo-r `supabase/migrations` folder-er file-gulo ekta ekta kore copy-paste kore **Run** koro, ei order-e:
`0001_schema`, `0002_rls`, `0003_seed_roles`, `0004_incidents`, `0005_separation_comments`, `0006_worker_profile_documents`.
Protita-te "Success" asha dorkar. Error ashle screenshot pathao.

## 4. Vercel-e variable boshao
Vercel → project → **Settings → Environment Variables**:
- `APP_MODE` = `production`
- `NEXT_PUBLIC_SUPABASE_URL` = project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon key
- `SUPABASE_SERVICE_ROLE_KEY` = service_role key (Sensitive tick dao)
- `NID_HASH_SALT` = ekta lomba random lekha
Tarpor **Deployments → Redeploy**.

## Ekhon ki baki (ami korbo, tumi value dile)
App-er screen-gulo ekhon memory-r demo data porhe. Real product-e login, worker/factory/incident data ar photo/NID upload Supabase theke ashbe. Ei wiring ekhono lekha hoyni, tai step 4 korleo site ekhon real hoye jabe na. Ami step 2-er value pele choto step-e kore korbo ar protita step test korbo.
