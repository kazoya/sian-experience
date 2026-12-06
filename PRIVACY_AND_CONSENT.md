# PRIVACY AND CONSENT (draft)

## Data collected

| Source | Data | Purpose |
|--------|------|---------|
| Google sign-in | email (private), name, avatar | Account |
| Feedback form | ratings, optional contact | Product improvement |
| QR scan | UA, timestamp | Analytics |
| WhatsApp | user types message client-side | Order inquiry |

## Consent

- **Publish review:** explicit checkbox; default off.  
- **Marketing offers:** separate optional checkbox.  
- Records stored in `consent_records`.

## Retention & deletion

- Configure retention in `app_settings` (future).  
- Account deletion: mark `users.deleted_at`, anonymize profile (workflow TBD).

## Children

Household products — avoid collecting children’s personal data.

## Manufacturer approval

This document is a **draft** for legal review; do not publish as final policy without sign-off.