# VERCEL DEPLOYMENT GUIDE

**Do not deploy until owner approves.**

## Steps

1. `vercel link` in `C:\Factories\SianExperience` (create project).  
2. Set environment variables (Production + Preview):

   - `DATABASE_URL`
   - `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`
   - `SIAN_APP_URL`, `NEXTAUTH_URL`
   - `GOOGLE_FORMS_WEBHOOK_SECRET`
   - `SIAN_WHATSAPP_NUMBER`
   - `SIAN_DEMO_MODE=false`

3. Run migrations against production DB: `npm run db:push` (from CI or local with prod URL — care!).  
4. `npm run db:seed` only for **test** stacks; use separate Neon branch for staging.  
5. `vercel deploy` or git integration — **only when authorized**.

## Neon + Vercel

- Use Neon integration or paste pooled connection string.  
- Expect cold starts on free tier (scale-to-zero ~5 min).

## Domains

- Configure approved domain for QR printing (`SIAN_APP_URL`).  
- Add domain in Vercel + Google OAuth redirect URIs.

## Post-deploy checks

- Sample URL loads without login.  
- Webhook signature test from Apps Script.  
- Google sign-in on staging.  
- Admin RBAC enforced with `SIAN_DEMO_MODE=false`.