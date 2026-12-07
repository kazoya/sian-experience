# Execution status journal — SIAN Experience OS

Last updated: 2026-12-07 (community APIs + moderation UI)

## Phase 0 — Discovery ✅

- Project home: `C:\Factories\SianExperience` (copied from initial `C:\SianExperience` scaffold). Next.js 16.5, React 19, Tailwind 4, shadcn UI.  
- Node v24.15 / npm 11.12 available. Vercel CLI not required for local build.  
- **Neon free tier** selected as primary DB (1 GB/project; scale-to-zero). Supabase free tier viable but pauses after 1 week inactivity.  
- Google Drive asset folder URL recorded in README (manual import).

## Phase 1 — Foundation ✅

- Drizzle PostgreSQL schema (`src/db/schema.ts`), env validation (`src/lib/env.ts`), roles (`src/lib/roles.ts`).  
- next-intl (`ar` default, `en`), Cairo + Inter fonts, cyan/navy visual system.  
- Demo fallback store when `DATABASE_URL` unset + `SIAN_DEMO_MODE=true`.
- **Factories / RCTC:** `project.json`, `RCTC.md`, `postcss.config.mjs`, taste-skill `src/styles/motion.css`, Promax-style tokens in `globals.css` (`.sian-shell`, `.sian-glass`).

## Phase 2 — Product experience ✅ (MVP)

- Product catalog + detail pages (FAQ, ratings distribution, reviews list).  
- Campaign + sample model; landing `/[locale]/sample/[token]`.  
- QR export API: PNG / SVG / PDF (`/api/admin/qr/[sampleId]`).

## Phase 3 — Feedback ✅ (MVP + mock)

- Webhook `POST /api/integrations/google-forms` (HMAC signature, idempotency, validation).  
- Mock test route `GET /api/integrations/mock-feedback` (labeled `isMock`).  
- Setup guides: `GOOGLE_FORMS_SETUP.md`, `GOOGLE_APPS_SCRIPT_INTEGRATION.md`.  
- CSV import: documented fallback; dedicated admin upload UI **not yet built**.

## Phase 4 — Community ✅ (pilot)

- Google Auth (Auth.js v5) wired; profile creation on sign-in when DB present.  
- `POST /api/reviews` → **pending** moderation; approved-only on product pages.  
- Demo pilot: compose with `pilotDisplayName` when OAuth not configured + `SIAN_DEMO_MODE=true`.  
- `POST /api/reviews/[id]/helpful`, `POST /api/reports`.  
- Admin: `/[locale]/admin/moderation` + moderation APIs.  
- **Not yet:** threaded comments UI/API (schema exists).

## Phase 5 — Analytics ✅ (MVP)

- Executive dashboard `/[locale]/admin` with Recharts + KPI cards.  
- Rule-based AI insights fallback (`src/lib/ai/feedback-analysis.ts`).  
- CSV metrics export: `GET /api/admin/export/metrics` (linked from admin dashboard).

## Phase 6 — Commerce ✅ (MVP)

- WhatsApp inquiry composer (no invented prices).  
- Confirmed orders + commissions: **schema + docs**; operator verification UI **pending**.

## Phase 7 — AI intelligence 🟡

- Rule-based analyzer only unless `AI_ANALYSIS_ENABLED` and provider added later.

## Phase 8 — Testing 🟡

- `npm run build` passes with `SIAN_DEMO_MODE=true`.  
- Manual E2E, a11y audit, security pen-test: **pending owner credentials / staging**.

## Phase 9 — Deployment ✅ (pilot)

- GitHub: https://github.com/kazoya/sian-experience (`master`)  
- Vercel: **muqasa/sian-experience** → https://sian-experience.vercel.app  
- Env (production): `SIAN_DEMO_MODE=true`, `AUTH_SECRET`, `SIAN_APP_URL`, `NEXTAUTH_URL`  
- **Still pending:** Neon via Vercel Storage (`NEON_VERCEL_SETUP.md`), Google OAuth, Forms webhook secret, custom domain, legal sign-off.

## Stop line (credentials)

| Item | Status |
|------|--------|
| Neon `DATABASE_URL` | Owner to provide |
| Google OAuth client | Owner to provide |
| Google Forms + Apps Script | Owner Google account |
| `GOOGLE_FORMS_WEBHOOK_SECRET` | Generate at deploy |
| `SIAN_WHATSAPP_NUMBER` | Manufacturer-approved |
| Public Vercel deploy | **Live** (pilot alias) |