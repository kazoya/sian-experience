# DATABASE SCHEMA

Source of truth: `src/db/schema.ts` (Drizzle). Apply with `npm run db:push`.

## Core entities

| Table | Purpose |
|-------|---------|
| `users` / `profiles` | Google auth users; public `displayName` only |
| `products` / `product_variants` / `product_faqs` | Catalog CMS |
| `product_batches` | Manufacturing batch tracking |
| `campaigns` | Marketing pilots; form URLs; campaign QR token |
| `samples` | Unique or campaign QR; scan + feedback status |
| `qr_scan_events` | Append-only scan analytics |
| `feedback_submissions` | Google Form / mock ingest |
| `reviews` / `comments` / `review_reactions` | Community |
| `moderation_reports` | User reports |
| `consent_records` | Publish / marketing consent |
| `purchase_inquiries` / `confirmed_orders` | Commerce funnel |
| `distributors` / `commissions` | Partner economics |
| `integration_events` | Webhook idempotency & health |
| `audit_logs` | Admin actions |
| `app_settings` | Key-value config |
| `ai_insights` | Stored summaries (AI or rule-based) |

## Enums

- `user_role`, `campaign_status`, `sample_qr_mode`, `moderation_status`, `commission_*`, `integration_status`

## Constraints

- `samples.public_token` unique (non-guessable hex).  
- `feedback_submissions.external_id` unique.  
- `review_reactions` unique per (review, user, type).

## Test data

Pilot seed sets `is_test_data = true` on products, campaigns, samples, distributors.

## ER (simplified)

```mermaid
erDiagram
  products ||--o{ product_variants : has
  products ||--o{ campaigns : promotes
  campaigns ||--o{ samples : issues
  samples ||--o{ qr_scan_events : logs
  samples ||--o{ feedback_submissions : receives
  products ||--o{ reviews : collects
  users ||--o{ reviews : writes
```