import { createHash } from "crypto";
import { createId } from "@paralleldrive/cuid2";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import {
  feedbackSubmissions,
  integrationEvents,
  samples,
  consentRecords,
} from "@/db/schema";

export const googleFormPayloadSchema = z.object({
  externalId: z.string().min(8),
  samplePublicToken: z.string().optional(),
  campaignId: z.string().optional(),
  productId: z.string().optional(),
  locale: z.enum(["ar", "en"]).optional(),
  isMock: z.boolean().optional(),
  overallSatisfaction: z.number().int().min(1).max(5).optional(),
  cleaningEffectiveness: z.number().int().min(1).max(5).optional(),
  fragranceSatisfaction: z.number().int().min(1).max(5).optional(),
  fragranceLongevity: z.number().int().min(1).max(5).optional(),
  easeOfUse: z.number().int().min(1).max(5).optional(),
  valueForMoney: z.number().int().min(1).max(5).optional(),
  comparisonNote: z.string().max(2000).optional(),
  wouldPurchase: z.boolean().optional(),
  wouldRecommend: z.boolean().optional(),
  preferredPackageSize: z.string().max(120).optional(),
  suggestions: z.string().max(4000).optional(),
  writtenReview: z.string().max(4000).optional(),
  contactName: z.string().max(120).optional(),
  contactPhone: z.string().max(40).optional(),
  contactEmail: z.string().email().optional(),
  publishConsent: z.boolean().optional(),
  marketingConsent: z.boolean().optional(),
  timestamp: z.string().optional(),
  nonce: z.string().optional(),
  signature: z.string().optional(),
});

export function verifyWebhookSignature(
  body: string,
  signature: string | null,
  secret: string,
): boolean {
  if (!signature) return false;
  const expected = createHash("sha256")
    .update(`${body}:${secret}`)
    .digest("hex");
  return expected === signature;
}

export async function ingestFeedbackPayload(
  raw: unknown,
  options?: { skipSignature?: boolean },
) {
  const parsed = googleFormPayloadSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.flatten() };
  }
  const data = parsed.data;
  const db = getDb();
  if (!db) {
    return {
      ok: true as const,
      demo: true,
      message: "Accepted in demo mode (no database)",
      externalId: data.externalId,
    };
  }

  const existing = await db.query.feedbackSubmissions.findFirst({
    where: eq(feedbackSubmissions.externalId, data.externalId),
  });
  if (existing) {
    await db.insert(integrationEvents).values({
      id: createId(),
      source: "google_forms",
      externalId: data.externalId,
      status: "duplicate",
      payload: data,
    });
    return { ok: true as const, duplicate: true, id: existing.id };
  }

  let sampleId: string | undefined;
  if (data.samplePublicToken) {
    const sample = await db.query.samples.findFirst({
      where: eq(samples.publicToken, data.samplePublicToken),
    });
    if (!sample) {
      return { ok: false as const, error: "Invalid sample token" };
    }
    sampleId = sample.id;
    if (
      data.campaignId &&
      sample.campaignId !== data.campaignId
    ) {
      return { ok: false as const, error: "Campaign mismatch" };
    }
    if (data.productId && sample.productId !== data.productId) {
      return { ok: false as const, error: "Product mismatch" };
    }
  }

  const id = createId();
  await db.insert(feedbackSubmissions).values({
    id,
    externalId: data.externalId,
    sampleId,
    campaignId: data.campaignId,
    productId: data.productId,
    source: options?.skipSignature ? "mock_test" : "google_forms",
    isMock: data.isMock ?? false,
    overallSatisfaction: data.overallSatisfaction,
    cleaningEffectiveness: data.cleaningEffectiveness,
    fragranceSatisfaction: data.fragranceSatisfaction,
    fragranceLongevity: data.fragranceLongevity,
    easeOfUse: data.easeOfUse,
    valueForMoney: data.valueForMoney,
    comparisonNote: data.comparisonNote,
    wouldPurchase: data.wouldPurchase,
    wouldRecommend: data.wouldRecommend,
    preferredPackageSize: data.preferredPackageSize,
    suggestions: data.suggestions,
    writtenReview: data.writtenReview,
    contactName: data.contactName,
    contactPhone: data.contactPhone,
    contactEmail: data.contactEmail,
    publishConsent: data.publishConsent ?? false,
    marketingConsent: data.marketingConsent ?? false,
    moderationStatus: data.publishConsent ? "pending" : "approved",
    locale: data.locale,
    rawPayload: data,
  });

  if (data.publishConsent) {
    await db.insert(consentRecords).values({
      id: createId(),
      feedbackId: id,
      consentType: "publish_review",
      granted: true,
    });
  }
  if (data.marketingConsent) {
    await db.insert(consentRecords).values({
      id: createId(),
      feedbackId: id,
      consentType: "marketing_offers",
      granted: true,
    });
  }

  if (sampleId) {
    await db
      .update(samples)
      .set({ feedbackStatus: "submitted" })
      .where(eq(samples.id, sampleId));
  }

  await db.insert(integrationEvents).values({
    id: createId(),
    source: "google_forms",
    externalId: data.externalId,
    status: "processed",
    payload: data,
    processedAt: new Date(),
  });

  return { ok: true as const, id };
}