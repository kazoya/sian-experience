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