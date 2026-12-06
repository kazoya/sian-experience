# SYSTEM ARCHITECTURE

```mermaid
flowchart LR
  subgraph physical [Physical]
    QR[QR on sample]
  end
  subgraph edge [Vercel / Next.js]
    WEB[Public pages]
    API[API routes]
    ADM[Admin dashboard]
  end
  subgraph google [Google]
    GF[Forms]
    GS[Sheets]
    GAS[Apps Script]
  end
  DB[(Neon Postgres)]
  WA[WhatsApp client]

  QR --> WEB
  WEB --> DB
  ADM --> DB
  GF --> GS --> GAS --> API
  API --> DB
  WEB --> WA
```

## App layers

- **Presentation:** `src/app/[locale]/*`, shadcn components, next-intl.  
- **Services:** `src/lib/services/*` (products, samples, analytics, feedback ingest).  
- **Data:** Drizzle schema + Neon HTTP driver.  
- **Integrations:** `POST /api/integrations/google-forms`, mock tester.  
- **Auth:** `src/auth.ts` + middleware (locale only; auth on routes/actions).

## Public vs private data

- Public: catalog, approved reviews, aggregate analytics.  
- Private: contact fields in `feedback_submissions`, emails in `users`, raw payloads.

## Security controls (implemented / planned)

| Control | Status |
|---------|--------|
| RBAC roles | Schema + helpers |
| Webhook HMAC | Implemented |
| Zod validation | Implemented |
| Rate limiting on APIs | Planned (Vercel firewall / middleware) |
| CSRF | Same-site cookies for auth; APIs use secrets |
| Audit log table | Schema ready |

## Scalability

- Stateless Next.js; DB indexes on `samples.public_token`, `feedback.external_id`, `reviews.product_id`.  
- Future: read replicas (Neon), queue for webhook retries, multi-tenant `organization_id` column (not in pilot MVP).