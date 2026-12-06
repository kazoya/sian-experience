# MANUFACTURER DEMONSTRATION GUIDE

## 15-minute walkthrough

1. **Brand home (AR):** http://localhost:3000/ar — slogan, journey explanation, test badges.  
2. **Scan experience:** http://localhost:3000/ar/sample/demo-token-pilot-001-a — welcome copy, product info, feedback CTA, WhatsApp block.  
3. **Product catalog:** `/ar/products` → powder placeholder detail with FAQ and empty reviews (no fake stars).  
4. **Executive dashboard:** `/ar/admin` with demo metrics + charts (enable `SIAN_DEMO_MODE=true`).  
5. **QR label:** download PDF from dashboard link — shows printable pilot label.  
6. **Mock feedback:** dashboard “Test feedback integration” — labeled mock JSON, not customer voice.

## Talking points

- Separates **purchase intent** from **verified orders**.  
- Negative reviews allowed; no rating manipulation.  
- Verified sample badge = validated participation, not lab proof.  
- AI slide: rule-based summary only until you approve paid AI.

## Before real pilot

- Replace placeholders with Drive assets.  
- Legal sign-off on privacy/terms.  
- Configure real Google Form + WhatsApp number.  
- Set `is_test_data = false` on production campaign clone.

## Asset import

Download from Google Drive folder and copy to `public/products/`, then update `products.images` in database.