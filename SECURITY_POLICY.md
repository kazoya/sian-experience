# SECURITY POLICY (engineering draft)

## Authentication & authorization

- Google OAuth via Auth.js; JWT sessions.  
- Role checks server-side (`src/lib/roles.ts`) on admin/API routes.  
- Least privilege per role list in product spec.

## Data protection

- Secrets only in environment variables.  
- Private feedback fields excluded from public pages.  
- Reviews require `publish_consent` + moderation approval.

## Integration security

- Webhook HMAC (`x-sian-signature`).  
- Idempotent `external_id` on feedback.  
- Validate sample/campaign/product alignment.

## Application hardening (roadmap)

- Rate limits on `/api/integrations/*` and auth routes.  
- CSP headers via `next.config.ts`.  
- Dependency audit before production (`npm audit`).

## Incident response

- Log to `audit_logs` and `integration_events`.  
- Rotate `GOOGLE_FORMS_WEBHOOK_SECRET` and `AUTH_SECRET` on suspicion.

## Jordan PDPL

Conduct legal review for personal data processing, retention, and deletion before public pilot (`PRIVACY_AND_CONSENT.md`).