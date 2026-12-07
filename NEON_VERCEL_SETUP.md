# Neon database via Vercel (SIAN Experience)

The Vercel team **muqasa** uses a **Vercel-managed Neon organization**. You cannot create a separate Neon project via the Neon CLI/API outside the Vercel integration.

## Steps

1. Open [Vercel Dashboard](https://vercel.com/muqasa/sian-experience) → **Storage** → **Connect Database** → **Neon**.
2. Create a database for `sian-experience` (EU region recommended for Jordan pilot).
3. Copy the **pooled** connection string (`DATABASE_URL`) into Vercel **Production** (and Preview if needed).
4. Locally, add the same URL to `.env.local` (never commit it).
5. From `C:\Factories\SianExperience`:

   ```powershell
   npm run db:push
   npm run db:seed
   ```

6. Set `SIAN_DEMO_MODE=false` on Production after seed + admin role promotion.
7. Promote your Google account after first login:

   ```sql
   UPDATE users SET role = 'super_admin' WHERE email = 'your@email.com';
   ```

## Optional env (same dashboard)

| Variable | Notes |
|----------|--------|
| `GOOGLE_FORMS_WEBHOOK_SECRET` | ≥16 chars; match Apps Script |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | OAuth client; redirect `https://sian-experience.vercel.app/api/auth/callback/google` |
| `SIAN_WHATSAPP_NUMBER` | E.164 without `+` or with — composer normalizes |

Redeploy after env changes (git push or **Redeploy** in Vercel).