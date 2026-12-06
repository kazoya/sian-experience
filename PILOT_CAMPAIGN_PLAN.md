# PILOT CAMPAIGN PLAN — Pilot 001

## Name

**SIAN Neighborhood Experience — Pilot 001** (`camp_pilot_001`)

## Objectives

- Measure satisfaction, fragrance perception, recommend rate, purchase intent.  
- Validate QR → feedback funnel with 50 households.

## Parameters

| Field | Value |
|-------|-------|
| Households | 50 |
| Product | Laundry powder placeholder SKU |
| Distribution | Free sample packs |
| Area | Configurable residential neighborhood (Amman) |
| Feedback window | Set `campaigns.ends_at` after manufacturer input |

## Execution steps

1. Import product photos from [Google Drive](https://drive.google.com/drive/folders/1ZWn4DRRw7EQR0NPRMJ0zClTolwllmHuS?usp=sharing).  
2. `npm run db:seed` (test data).  
3. Print 50 QR labels (PDF).  
4. Distribute with distributor record `dist_pilot_001`.  
5. Monitor `/ar/admin` metrics daily.  
6. Moderate consented reviews before publish.

## Test vs production

All seeded entities use `is_test_data = true`. Clone campaign with `is_test_data = false` for live pilot after approval.