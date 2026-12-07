import { and, asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  products,
  productVariants,
  productFaqs,
  reviews,
  profiles,
} from "@/db/schema";
import { DEMO_PRODUCT, getDemoPublishedReviews } from "@/data/demo-store";

export type ProductDetail = {
  id: string;
  slug: string;
  category: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  fragranceAr: string | null;
  fragranceEn: string | null;
  usageAr: string | null;
  usageEn: string | null;
  safetyAr: string | null;
  safetyEn: string | null;
  images: string[];
  isAvailable: boolean;
  isTestData: boolean;
  variants: Array<{
    id: string;
    labelAr: string;
    labelEn: string;
  }>;
  faqs: Array<{
    questionAr: string;
    questionEn: string;
    answerAr: string;
    answerEn: string;
  }>;
  avgRating: number;
  ratingDistribution: number[];
  publishedReviews: Array<{
    id: string;
    rating: number;
    body: string;
    locale: string;
    isVerifiedSample: boolean;
    helpfulCount: number;
    createdAt: Date;
    displayName: string;
  }>;
};

export async function listProducts() {
  const db = getDb();
  if (!db) return [DEMO_PRODUCT];
  return db.query.products.findMany({
    orderBy: [asc(products.sortOrder)],
    where: eq(products.isAvailable, true),
  });
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const db = getDb();
  if (!db) {
    if (slug === DEMO_PRODUCT.slug) return mapDemoProduct();
    return null;
  }

  const row = await db.query.products.findFirst({
    where: eq(products.slug, slug),
    with: {
      variants: true,
      faqs: true,
    },
  });
  if (!row) return null;

  const approvedReviews = await db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      body: reviews.body,
      locale: reviews.locale,
      isVerifiedSample: reviews.isVerifiedSample,
      helpfulCount: reviews.helpfulCount,
      createdAt: reviews.createdAt,
      displayName: profiles.displayName,
    })
    .from(reviews)
    .leftJoin(profiles, eq(reviews.userId, profiles.userId))
    .where(
      and(
        eq(reviews.productId, row.id),
        eq(reviews.moderationStatus, "approved"),
      ),
    )
    .orderBy(desc(reviews.createdAt));

  const ratingDistribution = [0, 0, 0, 0, 0];
  let sum = 0;
  for (const r of approvedReviews) {
    const idx = Math.min(5, Math.max(1, r.rating)) - 1;
    ratingDistribution[idx]++;
    sum += r.rating;
  }
  const avgRating =
    approvedReviews.length > 0 ? sum / approvedReviews.length : 0;

  return {
    ...row,
    variants: row.variants.map((v) => ({
      id: v.id,
      labelAr: v.labelAr,
      labelEn: v.labelEn,
    })),
    faqs: row.faqs.map((f) => ({
      questionAr: f.questionAr,
      questionEn: f.questionEn,
      answerAr: f.answerAr,
      answerEn: f.answerEn,
    })),
    avgRating,
    ratingDistribution,
    publishedReviews: approvedReviews.map((r) => ({
      ...r,
      displayName: r.displayName ?? "SIAN Customer",
    })),
  };
}

function mapDemoProduct(): ProductDetail {
  const approved = getDemoPublishedReviews(DEMO_PRODUCT.id);
  const ratingDistribution = [0, 0, 0, 0, 0];
  let sum = 0;
  for (const r of approved) {
    const idx = Math.min(5, Math.max(1, r.rating)) - 1;
    ratingDistribution[idx]++;
    sum += r.rating;
  }
  const avgRating = approved.length > 0 ? sum / approved.length : 0;

  return {
    id: DEMO_PRODUCT.id,
    slug: DEMO_PRODUCT.slug,
    category: DEMO_PRODUCT.category,
    nameAr: DEMO_PRODUCT.nameAr,
    nameEn: DEMO_PRODUCT.nameEn,
    descriptionAr: DEMO_PRODUCT.descriptionAr,
    descriptionEn: DEMO_PRODUCT.descriptionEn,
    fragranceAr: DEMO_PRODUCT.fragranceAr,
    fragranceEn: DEMO_PRODUCT.fragranceEn,
    usageAr: DEMO_PRODUCT.usageAr,
    usageEn: DEMO_PRODUCT.usageEn,
    safetyAr: DEMO_PRODUCT.safetyAr,
    safetyEn: DEMO_PRODUCT.safetyEn,
    images: DEMO_PRODUCT.images,
    isAvailable: DEMO_PRODUCT.isAvailable,
    isTestData: DEMO_PRODUCT.isTestData,
    variants: DEMO_PRODUCT.variants,
    faqs: DEMO_PRODUCT.faqs,
    avgRating,
    ratingDistribution,
    publishedReviews: approved.map((r) => ({
      id: r.id,
      rating: r.rating,
      body: r.body,
      locale: r.locale,
      isVerifiedSample: r.isVerifiedSample,
      helpfulCount: r.helpfulCount,
      createdAt: new Date(r.createdAt),
      displayName: r.displayName,
    })),
  };
}

export async function getProductById(id: string) {
  const db = getDb();
  if (!db) {
    return id === DEMO_PRODUCT.id ? DEMO_PRODUCT : null;
  }
  return db.query.products.findFirst({ where: eq(products.id, id) });
}