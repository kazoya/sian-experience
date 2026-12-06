import { NextResponse } from "next/server";
import { createId } from "@paralleldrive/cuid2";
import { ingestFeedbackPayload } from "@/lib/services/feedback-ingest";

/** GET triggers a clearly labeled mock submission for local testing without Google credentials. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const sample = url.searchParams.get("sample") ?? "demo-token-pilot-001-a";

  const payload = {
    externalId: `mock_${createId()}`,
    samplePublicToken: sample,
    campaignId: "camp_pilot_001",
    productId: "prod_pilot_powder",
    locale: "ar",
    isMock: true,
    overallSatisfaction: 4,
    cleaningEffectiveness: 4,
    fragranceSatisfaction: 3,
    fragranceLongevity: 3,
    easeOfUse: 5,
    wouldPurchase: true,
    wouldRecommend: true,
    suggestions: "[MOCK TEST DATA] تجربة تكامل — ليس رأي عميل حقيقي",
    publishConsent: false,
    marketingConsent: false,
  };

  const result = await ingestFeedbackPayload(payload, { skipSignature: true });
  return NextResponse.json({
    message: "Mock submission processed (labeled isMock=true)",
    result,
  });
}