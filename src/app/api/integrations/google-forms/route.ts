import { NextResponse } from "next/server";
import {
  ingestFeedbackPayload,
  verifyWebhookSignature,
} from "@/lib/services/feedback-ingest";

export async function POST(request: Request) {
  const secret = process.env.GOOGLE_FORMS_WEBHOOK_SECRET;
  const rawBody = await request.text();
  const signature = request.headers.get("x-sian-signature");

  if (!secret) {
    return NextResponse.json(
      { error: "Integration not configured" },
      { status: 503 },
    );
  }

  if (!verifyWebhookSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const result = await ingestFeedbackPayload(json);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json(result);
}