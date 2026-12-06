# MASTER PLAN — SIAN Experience OS

## Vision

Replace one-way free sampling with a measurable loop: **sample → scan → experience → feedback → community → intent → verified sale → product improvement**.

## Pilot

- **Campaign:** SIAN Neighborhood Experience — Pilot 001  
- **Scale:** ~50 households, one residential area in Jordan  
- **Product:** Manufacturer-approved laundry powder (placeholder content until Drive assets imported)  
- All pilot seed records flagged `isTestData: true`

## Architecture choices (cost-first)

| Layer | Choice | Rationale |
|-------|--------|-----------|
| App | Next.js App Router on Vercel | Free hobby tier, edge-friendly |
| DB | Neon Postgres free tier | 1 GB/project; Drizzle ORM |
| Auth | Auth.js + Google OAuth | No vendor lock-in; JWT sessions |
| Forms | Google Forms + Sheets + Apps Script | $0; familiar ops workflow |
| UI | Tailwind 4 + shadcn | Mobile-first, accessible baseline |
| Charts | Recharts | Lightweight dashboard |
| AI | Optional later; rule fallback now | No paid API by default |

## Roadmap after MVP

1. Admin CMS for products/campaigns/QR bulk jobs (50/100/500 labels).  
2. Community write APIs + moderation queue UI.  
3. Distributor portal (commissions approval workflow).  
4. CSV/PDF executive export + integration health panel.  
5. Jordan PDPL legal review + production launch checklist.

## Success metrics (pilot)

- Scan rate, feedback completion, satisfaction scores, recommend %, purchase intent %, **verified** order count, cost per household (manual cost input).

## Non-goals (launch)

- Invented logos, prices, claims, or fake social proof.  
- Auto-approving commissions or counting WhatsApp chats as revenue.