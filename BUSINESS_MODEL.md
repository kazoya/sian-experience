# BUSINESS MODEL — SIAN Experience OS

## Value proposition

For the manufacturer:

- Converts sampling spend into **data + community + leads** with attribution by campaign, distributor, and neighborhood.

For households:

- Free trial, simple feedback, optional public review, frictionless WhatsApp inquiry **without forced login**.

## Revenue & cost (pilot)

- **Sampling cost:** recorded as `estimatedSampleCost` per campaign (manual entry).  
- **Platform cost:** $0 infra target (Vercel hobby + Neon free) until limits hit.  
- **Revenue:** tracked only via **operator-verified** `confirmed_orders` — not WhatsApp intents.

## Unit economics (dashboard)

- Cost per acquired household = campaign cost / verified conversions (when cost entered).  
- Separate charts for **purchase intent** vs **confirmed purchase**.

## Distributor model

- Configurable commission: fixed, %, or per-order.  
- Status workflow: pending → approved → paid (manual approval only).

## Growth loops

1. Published reviews (with consent) drive catalog trust.  
2. Campaign QR analytics inform next neighborhood.  
3. AI/rule insights prioritize product fixes (fragrance, dosage, packaging).

## Asset pipeline

Import product photography from the shared Google Drive folder into `public/products/` and attach URLs in `products.images` JSON — placeholders until approval.