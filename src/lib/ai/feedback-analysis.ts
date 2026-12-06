import type { feedbackSubmissions } from "@/db/schema";

type FeedbackRow = Pick<
  typeof feedbackSubmissions.$inferSelect,
  | "overallSatisfaction"
  | "cleaningEffectiveness"
  | "fragranceSatisfaction"
  | "wouldPurchase"
  | "wouldRecommend"
  | "suggestions"
  | "writtenReview"
  | "locale"
>;

const complaintKeywords = [
  "رائحة",
  "عطر",
  "غسيل",
  "سعر",
  "تكلفة",
  "بقع",
  "smell",
  "fragrance",
  "price",
  "stain",
  "harsh",
  "قاسي",
];

export type RuleBasedInsight = {
  isAiGenerated: false;
  isRuleBasedFallback: true;
  summaryAr: string;
  summaryEn: string;
  payload: {
    avgOverall: number | null;
    purchaseIntentRate: number | null;
    recommendRate: number | null;
    topComplaintThemes: string[];
    strengths: string[];
    weaknesses: string[];
    note: string;
  };
};

export function analyzeFeedbackRuleBased(
  rows: FeedbackRow[],
): RuleBasedInsight {
  const n = rows.length;
  const avg = (vals: number[]) =>
    vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;

  const overall = rows
    .map((r) => r.overallSatisfaction)
    .filter((v): v is number => v != null);
  const purchase = rows.filter((r) => r.wouldPurchase === true).length;
  const recommend = rows.filter((r) => r.wouldRecommend === true).length;

  const textBlob = rows
    .map((r) => `${r.suggestions ?? ""} ${r.writtenReview ?? ""}`)
    .join(" ")
    .toLowerCase();

  const themes = complaintKeywords.filter((k) =>
    textBlob.includes(k.toLowerCase()),
  );

  const avgOverall = avg(overall);
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  if (avgOverall != null && avgOverall >= 4) {
    strengths.push("average_satisfaction_high");
  }
  if (avgOverall != null && avgOverall < 3) {
    weaknesses.push("average_satisfaction_low");
  }
  if (themes.length) weaknesses.push(...themes.slice(0, 5));

  return {
    isAiGenerated: false,
    isRuleBasedFallback: true,
    summaryAr:
      "[تحليل قواعد — ليس رأي عميل] ملخص تجريبي بناءً على بيانات الملاحظات المتاحة. البشر يقررون النشر والإجراء.",
    summaryEn:
      "[Rule-based analysis — not a customer quote] Draft summary from available feedback. Humans decide actions.",
    payload: {
      avgOverall,
      purchaseIntentRate: n ? purchase / n : null,
      recommendRate: n ? recommend / n : null,
      topComplaintThemes: themes,
      strengths,
      weaknesses,
      note: "AI Recommends, Humans Decide.",
    },
  };
}