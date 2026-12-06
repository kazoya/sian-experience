import { count, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  samples,
  qrScanEvents,
  feedbackSubmissions,
  confirmedOrders,
} from "@/db/schema";

export type DashboardMetrics = {
  samplesGenerated: number;
  samplesDistributed: number;
  uniqueSamplesScanned: number;
  totalQrScans: number;
  feedbackSubmissions: number;
  feedbackCompletionRate: number | null;
  avgOverallRating: number | null;
  avgCleaning: number | null;
  avgFragrance: number | null;
  recommendRate: number | null;
  purchaseIntentRate: number | null;
  confirmedPurchaseRate: number | null;
  isDemo: boolean;
};

const DEMO_METRICS: DashboardMetrics = {
  samplesGenerated: 50,
  samplesDistributed: 50,
  uniqueSamplesScanned: 0,
  totalQrScans: 0,
  feedbackSubmissions: 0,
  feedbackCompletionRate: null,
  avgOverallRating: null,
  avgCleaning: null,
  avgFragrance: null,
  recommendRate: null,
  purchaseIntentRate: null,
  confirmedPurchaseRate: null,
  isDemo: true,
};

export async function getExecutiveMetrics(filters?: {
  campaignId?: string;
  from?: Date;
  to?: Date;
}): Promise<DashboardMetrics> {
  const db = getDb();
  if (!db) return DEMO_METRICS;

  const campaignFilter = filters?.campaignId
    ? eq(samples.campaignId, filters.campaignId)
    : undefined;

  const [sampleStats] = await db
    .select({
      total: count(),
      scanned: sql<number>`count(*) filter (where ${samples.firstScannedAt} is not null)`,
      feedback: sql<number>`count(*) filter (where ${samples.feedbackStatus} = 'submitted')`,
    })
    .from(samples)
    .where(campaignFilter);

  const [scanStats] = await db
    .select({ total: count() })
    .from(qrScanEvents);

  const feedbackWhere = filters?.campaignId
    ? eq(feedbackSubmissions.campaignId, filters.campaignId)
    : undefined;

  const [fbStats] = await db
    .select({
      total: count(),
      avgOverall: sql<number | null>`avg(${feedbackSubmissions.overallSatisfaction})`,
      avgCleaning: sql<number | null>`avg(${feedbackSubmissions.cleaningEffectiveness})`,
      avgFragrance: sql<number | null>`avg(${feedbackSubmissions.fragranceSatisfaction})`,
      recommend: sql<number>`count(*) filter (where ${feedbackSubmissions.wouldRecommend} = true)`,
      purchaseIntent: sql<number>`count(*) filter (where ${feedbackSubmissions.wouldPurchase} = true)`,
    })
    .from(feedbackSubmissions)
    .where(feedbackWhere);

  const [confirmed] = await db
    .select({ total: count() })
    .from(confirmedOrders);

  const totalSamples = Number(sampleStats?.total ?? 0);
  const scanned = Number(sampleStats?.scanned ?? 0);
  const feedbackCount = Number(fbStats?.total ?? 0);
  const fbDenom = totalSamples || 1;

  return {
    samplesGenerated: totalSamples,
    samplesDistributed: totalSamples,
    uniqueSamplesScanned: scanned,
    totalQrScans: Number(scanStats?.total ?? 0),
    feedbackSubmissions: feedbackCount,
    feedbackCompletionRate: totalSamples
      ? Number(sampleStats?.feedback ?? 0) / fbDenom
      : null,
    avgOverallRating: fbStats?.avgOverall
      ? Number(fbStats.avgOverall)
      : null,
    avgCleaning: fbStats?.avgCleaning ? Number(fbStats.avgCleaning) : null,
    avgFragrance: fbStats?.avgFragrance ? Number(fbStats.avgFragrance) : null,
    recommendRate: feedbackCount
      ? Number(fbStats?.recommend ?? 0) / feedbackCount
      : null,
    purchaseIntentRate: feedbackCount
      ? Number(fbStats?.purchaseIntent ?? 0) / feedbackCount
      : null,
    confirmedPurchaseRate: feedbackCount
      ? Number(confirmed?.total ?? 0) / feedbackCount
      : null,
    isDemo: false,
  };
}

export async function listCampaignsForDashboard() {
  const db = getDb();
  if (!db) return [];
  return db.query.campaigns.findMany({
    orderBy: (c, { desc }) => [desc(c.createdAt)],
  });
}