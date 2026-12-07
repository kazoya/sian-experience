import { and, desc, eq, sql } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";
import { getDb } from "@/db";
import {
  moderationReports,
  profiles,
  reviewReactions,
  reviews,
} from "@/db/schema";
import {
  addDemoHelpfulVote,
  addDemoPendingReview,
  getDemoPublishedReviews,
  listDemoPendingReviews,
  moderateDemoReview,
} from "@/data/demo-store";
import { getEnv } from "@/lib/env";

const reviewInputSchema = {
  ratingMin: 1,
  ratingMax: 5,
  bodyMax: 4000,
  titleMax: 200,
  reasonMax: 500,
};

export function validateReviewBody(body: {
  productId: string;
  rating: number;
  body: string;
  title?: string | null;
  locale?: string;
}): string | null {
  if (!body.productId?.trim()) return "productId required";
  if (
    !Number.isInteger(body.rating) ||
    body.rating < reviewInputSchema.ratingMin ||
    body.rating > reviewInputSchema.ratingMax
  ) {
    return "rating must be 1–5";
  }
  const text = body.body?.trim();
  if (!text || text.length < 10) return "body too short";
  if (text.length > reviewInputSchema.bodyMax) return "body too long";
  if (body.title && body.title.length > reviewInputSchema.titleMax) {
    return "title too long";
  }
  return null;
}

export async function submitReview(input: {
  productId: string;
  userId: string | null;
  displayName: string;
  rating: number;
  body: string;
  title?: string | null;
  locale: string;
  sampleId?: string | null;
  isVerifiedSample?: boolean;
}): Promise<{ ok: true; id: string; status: "pending" } | { ok: false; error: string }> {
  const err = validateReviewBody(input);
  if (err) return { ok: false, error: err };

  const db = getDb();
  if (!db) {
    if (!getEnv().SIAN_DEMO_MODE) {
      return { ok: false, error: "Database not configured" };
    }
    const id = addDemoPendingReview({
      productId: input.productId,
      rating: input.rating,
      body: input.body.trim(),
      locale: input.locale,
      displayName: input.displayName,
      isVerifiedSample: input.isVerifiedSample ?? false,
    });
    return { ok: true, id, status: "pending" };
  }

  const id = createId();
  await db.insert(reviews).values({
    id,
    productId: input.productId,
    userId: input.userId,
    sampleId: input.sampleId ?? null,
    rating: input.rating,
    title: input.title?.trim() || null,
    body: input.body.trim(),
    locale: input.locale.slice(0, 5),
    isVerifiedSample: input.isVerifiedSample ?? false,
    moderationStatus: "pending",
  });
  return { ok: true, id, status: "pending" };
}

export async function markReviewHelpful(input: {
  reviewId: string;
  userId: string | null;
  anonKey: string | null;
}): Promise<
  | { ok: true; helpfulCount: number; alreadyVoted: boolean }
  | { ok: false; error: string }
> {
  const db = getDb();
  if (!db) {
    if (!getEnv().SIAN_DEMO_MODE) {
      return { ok: false, error: "Database not configured" };
    }
    const result = addDemoHelpfulVote(input.reviewId, input.anonKey ?? input.userId);
    if (!result) return { ok: false, error: "Review not found" };
    return result;
  }

  if (!input.userId) {
    return { ok: false, error: "Sign in required" };
  }

  const existing = await db.query.reviewReactions.findFirst({
    where: and(
      eq(reviewReactions.reviewId, input.reviewId),
      eq(reviewReactions.userId, input.userId),
      eq(reviewReactions.type, "helpful"),
    ),
  });
  if (existing) {
    const row = await db.query.reviews.findFirst({
      where: eq(reviews.id, input.reviewId),
    });
    return {
      ok: true,
      helpfulCount: row?.helpfulCount ?? 0,
      alreadyVoted: true,
    };
  }

  const reviewRow = await db.query.reviews.findFirst({
    where: and(
      eq(reviews.id, input.reviewId),
      eq(reviews.moderationStatus, "approved"),
    ),
  });
  if (!reviewRow) return { ok: false, error: "Review not found" };

  await db.insert(reviewReactions).values({
    id: createId(),
    reviewId: input.reviewId,
    userId: input.userId,
    type: "helpful",
  });
  await db
    .update(reviews)
    .set({
      helpfulCount: sql`${reviews.helpfulCount} + 1`,
      updatedAt: new Date(),
    })
    .where(eq(reviews.id, input.reviewId));

  const updated = await db.query.reviews.findFirst({
    where: eq(reviews.id, input.reviewId),
  });
  return {
    ok: true,
    helpfulCount: updated?.helpfulCount ?? reviewRow.helpfulCount + 1,
    alreadyVoted: false,
  };
}

export async function submitContentReport(input: {
  targetType: "review" | "comment";
  targetId: string;
  reporterUserId: string | null;
  reason: string;
}): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const reason = input.reason?.trim();
  if (!reason || reason.length < 5) return { ok: false, error: "reason too short" };
  if (reason.length > reviewInputSchema.reasonMax) {
    return { ok: false, error: "reason too long" };
  }

  const db = getDb();
  const id = createId();
  if (!db) {
    if (!getEnv().SIAN_DEMO_MODE) {
      return { ok: false, error: "Database not configured" };
    }
    return { ok: true, id };
  }

  await db.insert(moderationReports).values({
    id,
    targetType: input.targetType,
    targetId: input.targetId,
    reporterUserId: input.reporterUserId,
    reason,
    status: "pending",
  });
  return { ok: true, id };
}

export type PendingReviewRow = {
  id: string;
  productId: string;
  rating: number;
  body: string;
  locale: string;
  displayName: string;
  isVerifiedSample: boolean;
  createdAt: Date;
};

export async function listPendingReviewsForModeration(): Promise<PendingReviewRow[]> {
  const db = getDb();
  if (!db) {
    return listDemoPendingReviews().map((r) => ({
      ...r,
      createdAt: new Date(r.createdAt),
    }));
  }

  const rows = await db
    .select({
      id: reviews.id,
      productId: reviews.productId,
      rating: reviews.rating,
      body: reviews.body,
      locale: reviews.locale,
      isVerifiedSample: reviews.isVerifiedSample,
      createdAt: reviews.createdAt,
      displayName: profiles.displayName,
    })
    .from(reviews)
    .leftJoin(profiles, eq(reviews.userId, profiles.userId))
    .where(eq(reviews.moderationStatus, "pending"))
    .orderBy(desc(reviews.createdAt));

  return rows.map((r) => ({
    ...r,
    displayName: r.displayName ?? "SIAN Customer",
  }));
}

export async function setReviewModeration(
  reviewId: string,
  status: "approved" | "rejected",
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = getDb();
  if (!db) {
    if (!getEnv().SIAN_DEMO_MODE) {
      return { ok: false, error: "Database not configured" };
    }
    const ok = moderateDemoReview(reviewId, status);
    return ok ? { ok: true } : { ok: false, error: "Review not found" };
  }

  const result = await db
    .update(reviews)
    .set({ moderationStatus: status, updatedAt: new Date() })
    .where(eq(reviews.id, reviewId))
    .returning({ id: reviews.id });
  if (result.length === 0) return { ok: false, error: "Review not found" };
  return { ok: true };
}

/** Published reviews for demo product detail page. */
export function getDemoProductReviews(productId: string) {
  return getDemoPublishedReviews(productId);
}