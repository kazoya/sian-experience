# SIAN Experience OS

Bilingual (Arabic RTL / English LTR), mobile-first platform for **product sampling → feedback → community → WhatsApp inquiry → verified sales**.

**Project path:** `C:\Factories\SianExperience`  
**Deployment target:** Vercel (not deployed without owner approval)  
**Database:** PostgreSQL on [Neon](https://neon.com) free tier (recommended over Supabase pause limits for pilot uptime)

## Quick start (local, $0)

```powershell
cd C:\Factories\SianExperience
copy .env.example .env.local
# Set SIAN_DEMO_MODE=true (default in example) to browse without Neon
npm install
npm run dev
```

**Production (Vercel):**

- https://sian-experience.vercel.app/ar  
- Sample demo: https://sian-experience.vercel.app/ar/sample/demo-token-pilot-001-a  
- Admin (demo mode): https://sian-experience.vercel.app/ar/admin  

**GitHub:** https://github.com/kazoya/sian-experience

**Local:**

- Arabic home: http://localhost:3000/ar  
- Demo sample landing: http://localhost:3000/ar/sample/demo-token-pilot-001-a  
- Executive dashboard (demo mode): http://localhost:3000/ar/admin  

## With Neon (recommended for full functionality)

1. Create a Neon project (free tier: ~1 GB Postgres per project).  
2. Set `DATABASE_URL` in `.env.local`.  
3. Push schema: `npm run db:push`  
4. Seed pilot **TEST DATA**: `npm run db:seed`  
5. Promote your Google account to `super_admin` in the `users` table after first sign-in.

## Product assets (Google Drive)

Manufacturer media folder (not copied automatically — requires your download/auth):

https://drive.google.com/drive/folders/1ZWn4DRRw7EQR0NPRMJ0zClTolwllmHuS?usp=sharing

Place approved images under `public/products/` and update records via the admin catalog (API/DB) when the dashboard editor UI is extended.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Local development |
| `npm run build` | Production build (verified locally) |
| `npm run db:push` | Apply Drizzle schema to Neon |
| `npm run db:seed` | Pilot 001 test campaign + 50 sample tokens |

## Factories portfolio + RCTC

This site follows the same conventions as other factories under `C:\Factories` (e.g. `HittinMachinery`):

- `project.json` — portfolio metadata  
- `RCTC.md` — Role / Context / Task / Constraints brief (`rctc-skill`)  
- `postcss.config.mjs` + `@tailwindcss/postcss` — Tailwind v4 like Promax/factory sites  
- `src/styles/motion.css` — motion timings aligned with **taste-skill** (see `files/taqeem-programmer-handoff/.../motion.css`)  
- Brand shell classes: `.sian-shell`, `.sian-glass`, `.sian-glow` in `src/app/globals.css`

## Key docs

See `MASTER_PLAN.md`, `SYSTEM_ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `EXECUTION_STATUS.md`, and integration guides (`GOOGLE_*`, `VERCEL_DEPLOYMENT_GUIDE.md`).

## Principles

- No fake reviews, ratings, or sales.  
- Purchase **intent** ≠ confirmed orders.  
- Google Form prefills are **untrusted** — validated server-side.  
- **AI recommends, humans decide.**

*Try it. Experience it. Share it.* / *جرّبها، عِش التجربة، شارك رأيك.*