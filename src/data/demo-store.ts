/** In-memory demo data when DATABASE_URL is not configured. All records are marked isTestData. */

export const DEMO_PRODUCT = {
  id: "prod_pilot_powder",
  slug: "sian-laundry-powder-placeholder",
  category: "laundry_powder",
  nameAr: "مسحوق غسيل سيان (عيّنة تجريبية)",
  nameEn: "SIAN Laundry Powder (Pilot Placeholder)",
  descriptionAr:
    "وصف تجريبي — استبدل بنص معتمد من المصنّع. منتج مسحوق غسيل للتجربة المنزلية.",
  descriptionEn:
    "Placeholder description — replace with manufacturer-approved copy. Laundry powder for household trial.",
  fragranceAr: "عطر منعش (تجريبي)",
  fragranceEn: "Fresh scent (placeholder)",
  usageAr: "اتبع تعليمات الاستخدام المطبوعة على العبوة المعتمدة من المصنّع.",
  usageEn: "Follow usage instructions on manufacturer-approved packaging.",
  safetyAr: "تحذير: استخدم حسب تعليمات السلامة المعتمدة. بعيداً عن متناول الأطفال.",
  safetyEn:
    "Warning: Use per approved safety instructions. Keep out of reach of children.",
  images: ["/products/placeholder-powder.svg"],
  isAvailable: true,
  isTestData: true,
  variants: [
    {
      id: "var_small",
      labelAr: "حجم تجريبي صغير",
      labelEn: "Pilot small size",
    },
    {
      id: "var_medium",
      labelAr: "حجم تجريبي متوسط",
      labelEn: "Pilot medium size",
    },
  ],
  faqs: [
    {
      questionAr: "هل هذا المنتج النهائي؟",
      questionEn: "Is this the final product?",
      answerAr: "لا — هذه بيانات تجريبية للمنصة حتى اعتماد المصنّع.",
      answerEn: "No — pilot platform data until manufacturer approval.",
    },
  ],
  avgRating: 0,
  ratingDistribution: [0, 0, 0, 0, 0],
  reviews: [] as Array<{
    id: string;
    rating: number;
    body: string;
    locale: string;
    isVerifiedSample: boolean;
    helpfulCount: number;
    createdAt: string;
    displayName: string;
  }>,
};

type DemoReviewRecord = (typeof DEMO_PRODUCT.reviews)[number] & {
  moderationStatus: "pending" | "approved" | "rejected";
  productId: string;
};

const demoReviews: DemoReviewRecord[] = [];
const demoHelpfulVoters = new Map<string, Set<string>>();

export function getDemoPublishedReviews(productId: string) {
  return demoReviews.filter(
    (r) => r.productId === productId && r.moderationStatus === "approved",
  );
}

export function listDemoPendingReviews() {
  return demoReviews.filter((r) => r.moderationStatus === "pending");
}

export function addDemoPendingReview(input: {
  productId: string;
  rating: number;
  body: string;
  locale: string;
  displayName: string;
  isVerifiedSample: boolean;
}): string {
  const id = `demo_review_${demoReviews.length + 1}`;
  demoReviews.push({
    id,
    productId: input.productId,
    rating: input.rating,
    body: input.body,
    locale: input.locale,
    isVerifiedSample: input.isVerifiedSample,
    helpfulCount: 0,
    createdAt: new Date().toISOString(),
    displayName: input.displayName,
    moderationStatus: "pending",
  });
  return id;
}

export function moderateDemoReview(
  reviewId: string,
  status: "approved" | "rejected",
): boolean {
  const row = demoReviews.find((r) => r.id === reviewId);
  if (!row) return false;
  row.moderationStatus = status;
  return true;
}

export function addDemoHelpfulVote(
  reviewId: string,
  voterKey: string | null,
): { ok: true; helpfulCount: number; alreadyVoted: boolean } | null {
  const row = demoReviews.find(
    (r) => r.id === reviewId && r.moderationStatus === "approved",
  );
  if (!row) return null;
  const key = voterKey ?? "anon";
  let voters = demoHelpfulVoters.get(reviewId);
  if (!voters) {
    voters = new Set();
    demoHelpfulVoters.set(reviewId, voters);
  }
  if (voters.has(key)) {
    return { ok: true, helpfulCount: row.helpfulCount, alreadyVoted: true };
  }
  voters.add(key);
  row.helpfulCount += 1;
  return { ok: true, helpfulCount: row.helpfulCount, alreadyVoted: false };
}

export const DEMO_CAMPAIGN = {
  id: "camp_pilot_001",
  slug: "sian-neighborhood-experience-pilot-001",
  nameAr: "تجربة الحي — تجريبي 001",
  nameEn: "SIAN Neighborhood Experience — Pilot 001",
  productId: DEMO_PRODUCT.id,
  distributionArea: "حي سكني — عمان (تجريبي)",
  status: "active" as const,
  targetHouseholds: 50,
  sampleCount: 50,
  isTestData: true,
  googleFormUrlAr: "",
  googleFormUrlEn: "",
  googleFormEmbedAr: null as string | null,
  googleFormEmbedEn: null as string | null,
};

export const DEMO_SAMPLES = [
  {
    id: "sample_demo_01",
    publicToken: "demo-token-pilot-001-a",
    productId: DEMO_PRODUCT.id,
    campaignId: DEMO_CAMPAIGN.id,
    scanCount: 0,
    isTestData: true,
  },
  {
    id: "sample_demo_02",
    publicToken: "demo-token-pilot-001-b",
    productId: DEMO_PRODUCT.id,
    campaignId: DEMO_CAMPAIGN.id,
    scanCount: 0,
    isTestData: true,
  },
];