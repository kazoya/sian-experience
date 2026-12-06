import { eq, sql } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";
import { getDb } from "@/db";
import { samples, qrScanEvents, campaigns } from "@/db/schema";
import { DEMO_SAMPLES, DEMO_CAMPAIGN, DEMO_PRODUCT } from "@/data/demo-store";
import { getProductById } from "./products";

export async function getSampleByToken(publicToken: string) {
  const db = getDb();
  if (!db) {
    const sample =
      DEMO_SAMPLES.find((s) => s.publicToken === publicToken) ?? null;
    if (!sample) return null;
    return {
      ...sample,
      campaign: DEMO_CAMPAIGN,
      product: DEMO_PRODUCT,
    };
  }

  const sample = await db.query.samples.findFirst({
    where: eq(samples.publicToken, publicToken),
    with: {
      campaign: true,
      product: true,
    },
  });
  return sample ?? null;
}

export async function recordSampleScan(
  publicToken: string,
  meta: { userAgent?: string; referrer?: string; locale?: string },
) {
  const db = getDb();
  if (!db) return;

  const sample = await db.query.samples.findFirst({
    where: eq(samples.publicToken, publicToken),
  });
  if (!sample) return;

  const now = new Date();
  await db.insert(qrScanEvents).values({
    id: createId(),
    sampleId: sample.id,
    campaignId: sample.campaignId,
    userAgent: meta.userAgent,
    referrer: meta.referrer,
    locale: meta.locale,
    isTestData: sample.isTestData,
  });

  await db
    .update(samples)
    .set({
      scanCount: sql`${samples.scanCount} + 1`,
      firstScannedAt: sample.firstScannedAt ?? now,
    })
    .where(eq(samples.id, sample.id));
}

export async function getCampaignByQrToken(token: string) {
  const db = getDb();
  if (!db) {
    if (token === "demo-campaign-qr-pilot-001") {
      return { ...DEMO_CAMPAIGN, product: DEMO_PRODUCT };
    }
    return null;
  }
  const camp = await db.query.campaigns.findFirst({
    where: eq(campaigns.campaignQrPublicToken, token),
    with: { product: true },
  });
  return camp ?? null;
}

export function buildSampleLandingUrl(
  baseUrl: string,
  locale: string,
  publicToken: string,
) {
  return `${baseUrl}/${locale}/sample/${publicToken}`;
}