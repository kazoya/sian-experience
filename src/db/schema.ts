import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const roleEnum = pgEnum("user_role", [
  "super_admin",
  "manufacturer_admin",
  "product_manager",
  "marketing_manager",
  "cx_manager",
  "distributor",
  "customer",
  "anonymous",
]);

export const campaignStatusEnum = pgEnum("campaign_status", [
  "draft",
  "active",
  "paused",
  "completed",
  "archived",
]);

export const sampleQrModeEnum = pgEnum("sample_qr_mode", [
  "campaign",
  "unique_sample",
]);

export const moderationStatusEnum = pgEnum("moderation_status", [
  "pending",
  "approved",
  "rejected",
  "flagged",
]);

export const commissionTypeEnum = pgEnum("commission_type", [
  "fixed",
  "percentage",
  "per_order",
]);

export const commissionStatusEnum = pgEnum("commission_status", [
  "pending",
  "approved",
  "paid",
  "rejected",
]);

export const integrationStatusEnum = pgEnum("integration_status", [
  "received",
  "processed",
  "duplicate",
  "failed",
  "retrying",
]);

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    emailVerified: timestamp("email_verified", { withTimezone: true }),
    name: text("name"),
    image: text("image"),
    role: roleEnum("role").default("customer").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("users_email_unique").on(t.email)],
);

export const profiles = pgTable("profiles", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  displayName: varchar("display_name", { length: 120 }).notNull(),
  locale: varchar("locale", { length: 5 }).default("ar").notNull(),
  bio: text("bio"),
  isPublic: boolean("is_public").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const products = pgTable(
  "products",
  {
    id: text("id").primaryKey(),
    slug: varchar("slug", { length: 160 }).notNull(),
    category: varchar("category", { length: 80 }).notNull(),
    nameAr: varchar("name_ar", { length: 255 }).notNull(),
    nameEn: varchar("name_en", { length: 255 }).notNull(),
    descriptionAr: text("description_ar").notNull(),
    descriptionEn: text("description_en").notNull(),
    fragranceAr: varchar("fragrance_ar", { length: 120 }),
    fragranceEn: varchar("fragrance_en", { length: 120 }),
    usageAr: text("usage_ar"),
    usageEn: text("usage_en"),
    safetyAr: text("safety_ar"),
    safetyEn: text("safety_en"),
    images: jsonb("images").$type<string[]>().default([]).notNull(),
    isAvailable: boolean("is_available").default(true).notNull(),
    isTestData: boolean("is_test_data").default(false).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [uniqueIndex("products_slug_unique").on(t.slug)],
);

export const productVariants = pgTable("product_variants", {
  id: text("id").primaryKey(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  labelAr: varchar("label_ar", { length: 120 }).notNull(),
  labelEn: varchar("label_en", { length: 120 }).notNull(),
  sku: varchar("sku", { length: 80 }),
  isAvailable: boolean("is_available").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const productBatches = pgTable("product_batches", {
  id: text("id").primaryKey(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  batchNumber: varchar("batch_number", { length: 80 }).notNull(),
  manufacturedAt: timestamp("manufactured_at", { withTimezone: true }),
  notes: text("notes"),
});

export const distributors = pgTable("distributors", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  name: varchar("name", { length: 160 }).notNull(),
  area: varchar("area", { length: 160 }),
  phone: varchar("phone", { length: 40 }),
  commissionType: commissionTypeEnum("commission_type")
    .default("percentage")
    .notNull(),
  commissionValue: numeric("commission_value", { precision: 10, scale: 2 }),
  isActive: boolean("is_active").default(true).notNull(),
  isTestData: boolean("is_test_data").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const campaigns = pgTable("campaigns", {
  id: text("id").primaryKey(),
  slug: varchar("slug", { length: 160 }).notNull(),
  nameAr: varchar("name_ar", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }).notNull(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id),
  distributorId: text("distributor_id").references(() => distributors.id),
  distributionArea: varchar("distribution_area", { length: 160 }).notNull(),
  status: campaignStatusEnum("status").default("draft").notNull(),
  targetHouseholds: integer("target_households").default(50).notNull(),
  sampleCount: integer("sample_count").default(0).notNull(),
  estimatedSampleCost: numeric("estimated_sample_cost", {
    precision: 12,
    scale: 2,
  }),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  googleFormUrlAr: text("google_form_url_ar"),
  googleFormUrlEn: text("google_form_url_en"),
  googleFormEmbedAr: text("google_form_embed_ar"),
  googleFormEmbedEn: text("google_form_embed_en"),
  campaignQrPublicToken: varchar("campaign_qr_public_token", { length: 64 }),
  isTestData: boolean("is_test_data").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const samples = pgTable(
  "samples",
  {
    id: text("id").primaryKey(),
    publicToken: varchar("public_token", { length: 64 }).notNull(),
    qrMode: sampleQrModeEnum("qr_mode").default("unique_sample").notNull(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id),
    campaignId: text("campaign_id")
      .notNull()
      .references(() => campaigns.id),
    batchId: text("batch_id").references(() => productBatches.id),
    batchNumber: varchar("batch_number", { length: 80 }),
    distributionDate: timestamp("distribution_date", { withTimezone: true }),
    distributionArea: varchar("distribution_area", { length: 160 }),
    distributorId: text("distributor_id").references(() => distributors.id),
    scanCount: integer("scan_count").default(0).notNull(),
    firstScannedAt: timestamp("first_scanned_at", { withTimezone: true }),
    feedbackStatus: varchar("feedback_status", { length: 40 })
      .default("none")
      .notNull(),
    purchaseConversionStatus: varchar("purchase_conversion_status", {
      length: 40,
    })
      .default("unknown")
      .notNull(),
    isTestData: boolean("is_test_data").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("samples_public_token_unique").on(t.publicToken),
    index("samples_campaign_idx").on(t.campaignId),
  ],
);

export const qrScanEvents = pgTable(
  "qr_scan_events",
  {
    id: text("id").primaryKey(),
    sampleId: text("sample_id")
      .notNull()
      .references(() => samples.id, { onDelete: "cascade" }),
    campaignId: text("campaign_id").references(() => campaigns.id),
    scannedAt: timestamp("scanned_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    userAgent: text("user_agent"),
    referrer: text("referrer"),
    locale: varchar("locale", { length: 5 }),
    isTestData: boolean("is_test_data").default(false).notNull(),
  },
  (t) => [index("qr_scan_sample_idx").on(t.sampleId)],
);

export const feedbackSubmissions = pgTable(
  "feedback_submissions",
  {
    id: text("id").primaryKey(),
    externalId: varchar("external_id", { length: 128 }),
    sampleId: text("sample_id").references(() => samples.id),
    campaignId: text("campaign_id").references(() => campaigns.id),
    productId: text("product_id").references(() => products.id),
    source: varchar("source", { length: 40 }).default("google_forms").notNull(),
    isMock: boolean("is_mock").default(false).notNull(),
    overallSatisfaction: integer("overall_satisfaction"),
    cleaningEffectiveness: integer("cleaning_effectiveness"),
    fragranceSatisfaction: integer("fragrance_satisfaction"),
    fragranceLongevity: integer("fragrance_longevity"),
    easeOfUse: integer("ease_of_use"),
    valueForMoney: integer("value_for_money"),
    comparisonNote: text("comparison_note"),
    wouldPurchase: boolean("would_purchase"),
    wouldRecommend: boolean("would_recommend"),
    preferredPackageSize: varchar("preferred_package_size", { length: 120 }),
    suggestions: text("suggestions"),
    writtenReview: text("written_review"),
    contactName: text("contact_name"),
    contactPhone: text("contact_phone"),
    contactEmail: text("contact_email"),
    publishConsent: boolean("publish_consent").default(false).notNull(),
    marketingConsent: boolean("marketing_consent").default(false).notNull(),
    moderationStatus: moderationStatusEnum("moderation_status")
      .default("pending")
      .notNull(),
    locale: varchar("locale", { length: 5 }),
    rawPayload: jsonb("raw_payload"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("feedback_external_id_unique").on(t.externalId),
    index("feedback_campaign_idx").on(t.campaignId),
  ],
);

export const reviews = pgTable(
  "reviews",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    feedbackId: text("feedback_id").references(() => feedbackSubmissions.id),
    sampleId: text("sample_id").references(() => samples.id),
    rating: integer("rating").notNull(),
    title: varchar("title", { length: 200 }),
    body: text("body").notNull(),
    locale: varchar("locale", { length: 5 }).default("ar").notNull(),
    isVerifiedSample: boolean("is_verified_sample").default(false).notNull(),
    isManufacturerResponse: boolean("is_manufacturer_response")
      .default(false)
      .notNull(),
    moderationStatus: moderationStatusEnum("moderation_status")
      .default("pending")
      .notNull(),
    helpfulCount: integer("helpful_count").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("reviews_product_idx").on(t.productId)],
);

export const comments = pgTable("comments", {
  id: text("id").primaryKey(),
  reviewId: text("review_id")
    .notNull()
    .references(() => reviews.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  parentId: text("parent_id"),
  body: text("body").notNull(),
  moderationStatus: moderationStatusEnum("moderation_status")
    .default("approved")
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const reviewReactions = pgTable(
  "review_reactions",
  {
    id: text("id").primaryKey(),
    reviewId: text("review_id")
      .notNull()
      .references(() => reviews.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 20 }).default("helpful").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("review_reaction_unique").on(t.reviewId, t.userId, t.type),
  ],
);

export const moderationReports = pgTable("moderation_reports", {
  id: text("id").primaryKey(),
  targetType: varchar("target_type", { length: 40 }).notNull(),
  targetId: text("target_id").notNull(),
  reporterUserId: text("reporter_user_id").references(() => users.id),
  reason: text("reason").notNull(),
  status: moderationStatusEnum("status").default("pending").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const consentRecords = pgTable("consent_records", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id),
  feedbackId: text("feedback_id").references(() => feedbackSubmissions.id),
  consentType: varchar("consent_type", { length: 80 }).notNull(),
  granted: boolean("granted").notNull(),
  recordedAt: timestamp("recorded_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const purchaseInquiries = pgTable("purchase_inquiries", {
  id: text("id").primaryKey(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id),
  variantId: text("variant_id").references(() => productVariants.id),
  campaignId: text("campaign_id").references(() => campaigns.id),
  sampleId: text("sample_id").references(() => samples.id),
  quantity: integer("quantity").default(1).notNull(),
  deliveryArea: varchar("delivery_area", { length: 160 }),
  messagePreview: text("message_preview"),
  attributionToken: varchar("attribution_token", { length: 64 }),
  status: varchar("status", { length: 40 }).default("inquiry").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const confirmedOrders = pgTable("confirmed_orders", {
  id: text("id").primaryKey(),
  inquiryId: text("inquiry_id").references(() => purchaseInquiries.id),
  distributorId: text("distributor_id").references(() => distributors.id),
  verifiedByUserId: text("verified_by_user_id").references(() => users.id),
  orderTotal: numeric("order_total", { precision: 12, scale: 2 }),
  status: varchar("status", { length: 40 }).default("confirmed").notNull(),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const commissions = pgTable("commissions", {
  id: text("id").primaryKey(),
  distributorId: text("distributor_id")
    .notNull()
    .references(() => distributors.id),
  orderId: text("order_id").references(() => confirmedOrders.id),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  status: commissionStatusEnum("status").default("pending").notNull(),
  approvedByUserId: text("approved_by_user_id").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const productFaqs = pgTable("product_faqs", {
  id: text("id").primaryKey(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  questionAr: text("question_ar").notNull(),
  questionEn: text("question_en").notNull(),
  answerAr: text("answer_ar").notNull(),
  answerEn: text("answer_en").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: text("id").primaryKey(),
    actorUserId: text("actor_user_id").references(() => users.id),
    action: varchar("action", { length: 120 }).notNull(),
    entityType: varchar("entity_type", { length: 80 }),
    entityId: text("entity_id"),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("audit_created_idx").on(t.createdAt)],
);

export const integrationEvents = pgTable(
  "integration_events",
  {
    id: text("id").primaryKey(),
    source: varchar("source", { length: 80 }).notNull(),
    externalId: varchar("external_id", { length: 128 }),
    status: integrationStatusEnum("status").default("received").notNull(),
    payload: jsonb("payload"),
    errorMessage: text("error_message"),
    processedAt: timestamp("processed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("integration_external_idx").on(t.externalId)],
);

export const appSettings = pgTable("app_settings", {
  key: varchar("key", { length: 120 }).primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const aiInsights = pgTable("ai_insights", {
  id: text("id").primaryKey(),
  scope: varchar("scope", { length: 80 }).notNull(),
  scopeId: text("scope_id"),
  summaryAr: text("summary_ar"),
  summaryEn: text("summary_en"),
  isAiGenerated: boolean("is_ai_generated").default(false).notNull(),
  isRuleBasedFallback: boolean("is_rule_based_fallback")
    .default(true)
    .notNull(),
  payload: jsonb("payload"),
  generatedAt: timestamp("generated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [users.id],
    references: [profiles.userId],
  }),
  reviews: many(reviews),
}));

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, { fields: [profiles.userId], references: [users.id] }),
}));

export const productsRelations = relations(products, ({ many }) => ({
  variants: many(productVariants),
  faqs: many(productFaqs),
  reviews: many(reviews),
}));

export const campaignsRelations = relations(campaigns, ({ one, many }) => ({
  product: one(products, {
    fields: [campaigns.productId],
    references: [products.id],
  }),
  samples: many(samples),
}));

export const samplesRelations = relations(samples, ({ one }) => ({
  product: one(products, {
    fields: [samples.productId],
    references: [products.id],
  }),
  campaign: one(campaigns, {
    fields: [samples.campaignId],
    references: [campaigns.id],
  }),
}));