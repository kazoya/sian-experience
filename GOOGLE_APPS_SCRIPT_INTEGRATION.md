# GOOGLE APPS SCRIPT INTEGRATION

## Overview

On form submit → Sheet row → Apps Script POST → `https://<your-domain>/api/integrations/google-forms`

## Apps Script (template)

```javascript
const WEBHOOK_URL = "https://YOUR_DOMAIN/api/integrations/google-forms";
const SECRET = "YOUR_GOOGLE_FORMS_WEBHOOK_SECRET";

function onFormSubmit(e) {
  const row = e.values;
  const payload = {
    externalId: Utilities.getUuid(),
    samplePublicToken: row[/* index */ 10],
    campaignId: row[11],
    productId: row[12],
    overallSatisfaction: Number(row[1]),
  // map remaining columns...
    timestamp: new Date().toISOString(),
  };
  const body = JSON.stringify(payload);
  const signature = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    body + ":" + SECRET,
  )
    .map((b) => (b < 0 ? b + 256 : b).toString(16).padStart(2, "0"))
    .join("");

  UrlFetchApp.fetch(WEBHOOK_URL, {
    method: "post",
    contentType: "application/json",
    headers: { "x-sian-signature": signature },
    payload: body,
    muteHttpExceptions: true,
  });
}
```

**Important:** Match digest algorithm to server (`sha256(body + ':' + secret)` hex) in `verifyWebhookSignature`.

## Reliability

- Store `externalId` in Sheet column to retry failed posts.  
- Dead-letter rows highlighted in Sheet; operator can re-run script.  
- Server records `integration_events` with status `duplicate` / `failed`.

## Security

- Never commit `SECRET` to git; set in Script Properties + Vercel env.  
- Do not publish Sheet URLs publicly.

## Local test

Set `GOOGLE_FORMS_WEBHOOK_SECRET` in `.env.local` and use mock payload tool or curl with computed signature.