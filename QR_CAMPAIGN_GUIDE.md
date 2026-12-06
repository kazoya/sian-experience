# QR CAMPAIGN GUIDE

## Modes

| Mode | Token | URL pattern |
|------|-------|-------------|
| **Campaign QR** | `campaigns.campaign_qr_public_token` | Landing resolves to campaign default product |
| **Unique sample** | `samples.public_token` | `/[locale]/sample/<token>` |

Tokens are cryptographically random hex (24 bytes).

## Printable labels

```http
GET /api/admin/qr/{sampleId}?format=png|svg|pdf&locale=ar
```

Requires marketing/admin role (or demo token id when DB absent).

## Bulk generation

1. `npm run db:seed` creates 50 pilot samples.  
2. For 100/500 runs, extend `scripts/seed.ts` or add admin bulk job (roadmap).  
3. Print PDF labels; mark physical packs with batch `PILOT-BATCH-001`.

## Demo tokens (development)

- `demo-token-pilot-001-a`  
- `demo-token-pilot-001-b`  
- Campaign QR token: `demo-campaign-qr-pilot-001`

## Analytics

Each scan writes `qr_scan_events` and increments `samples.scan_count`.

Template asset: `public/products/placeholder-powder.svg` (replace with Drive photos).