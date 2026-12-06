import "dotenv/config";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { createId } from "@paralleldrive/cuid2";
import { randomBytes } from "crypto";
import * as schema from "../src/db/schema";

function token() {
  return randomBytes(24).toString("hex");
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is required to seed.");
    process.exit(1);
  }
  const sql = neon(process.env.DATABASE_URL);
  const db = drizzle(sql, { schema });

  const productId = "prod_pilot_powder";
  const campaignId = "camp_pilot_001";
  const distributorId = "dist_pilot_001";

  await db
    .insert(schema.products)
    .values({
      id: productId,
      slug: "sian-laundry-powder-placeholder",
      category: "laundry_powder",
      nameAr: "مسحوق غسيل سيان (عيّنة تجريبية)",
      nameEn: "SIAN Laundry Powder (Pilot Placeholder)",
      descriptionAr:
        "وصف تجريبي — استبدل بنص معتمد من المصنّع بعد مراجعة المواد من Google Drive.",
      descriptionEn:
        "Placeholder copy — replace with manufacturer-approved content from Google Drive assets.",
      fragranceAr: "عطر منعش (تجريبي)",
      fragranceEn: "Fresh scent (placeholder)",
      usageAr: "اتبع تعليمات العبوة المعتمدة.",
      usageEn: "Follow approved packaging instructions.",
      safetyAr: "تحذيرات السلامة المعتمدة من المصنّع فقط.",
      safetyEn: "Manufacturer-approved safety warnings only.",
      images: ["/products/placeholder-powder.svg"],
      isTestData: true,
      sortOrder: 1,
    })
    .onConflictDoNothing();

  await db
    .insert(schema.productVariants)
    .values([
      {
        id: "var_pilot_small",
        productId,
        labelAr: "عبوة تجريبية صغيرة",
        labelEn: "Pilot small pack",
      },
      {
        id: "var_pilot_medium",
        productId,
        labelAr: "عبوة تجريبية متوسطة",
        labelEn: "Pilot medium pack",
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(schema.productFaqs)
    .values({
      id: createId(),
      productId,
      questionAr: "هل هذه الأسعار النهائية؟",
      questionEn: "Are these final prices?",
      answerAr: "لا — لا تُعرض أسعار حتى اعتماد المصنّع.",
      answerEn: "No — prices are not shown until manufacturer approval.",
      sortOrder: 1,
    })
    .onConflictDoNothing();

  await db
    .insert(schema.distributors)
    .values({
      id: distributorId,
      name: "Pilot Distributor — TEST",
      area: "Residential neighborhood — Amman (pilot)",
      commissionType: "percentage",
      commissionValue: "8.00",
      isTestData: true,
    })
    .onConflictDoNothing();

  const campaignQr = "demo-campaign-qr-pilot-001";

  await db
    .insert(schema.campaigns)
    .values({
      id: campaignId,
      slug: "sian-neighborhood-experience-pilot-001",
      nameAr: "تجربة الحي — تجريبي 001",
      nameEn: "SIAN Neighborhood Experience — Pilot 001",
      productId,
      distributorId,
      distributionArea: "حي سكني — عمان (50 أسرة)",
      status: "active",
      targetHouseholds: 50,
      sampleCount: 50,
      estimatedSampleCost: "0.00",
      campaignQrPublicToken: campaignQr,
      isTestData: true,
    })
    .onConflictDoNothing();

  const sampleTokens = [
    "demo-token-pilot-001-a",
    "demo-token-pilot-001-b",
    ...Array.from({ length: 48 }, () => token()),
  ];

  for (let i = 0; i < sampleTokens.length; i++) {
    const id = i < 2 ? `sample_demo_0${i + 1}` : createId();
    await db
      .insert(schema.samples)
      .values({
        id,
        publicToken: sampleTokens[i]!,
        qrMode: "unique_sample",
        productId,
        campaignId,
        distributorId,
        distributionArea: "Amman pilot neighborhood",
        batchNumber: "PILOT-BATCH-001",
        distributionDate: new Date(),
        isTestData: true,
      })
      .onConflictDoNothing();
  }

  await db
    .insert(schema.appSettings)
    .values({
      key: "pilot_campaign_id",
      value: { campaignId, productId, isTestData: true },
    })
    .onConflictDoNothing();

  console.log("Seed complete (TEST DATA). Campaign:", campaignId);
  console.log("Demo sample tokens:", sampleTokens.slice(0, 2).join(", "));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});