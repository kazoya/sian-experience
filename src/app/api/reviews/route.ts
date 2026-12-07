import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, canSubmitReviewWithoutAuth } from "@/lib/api/guards";
import { submitReview } from "@/lib/services/reviews";
import { getProductById } from "@/lib/services/products";
import { isGoogleAuthConfigured } from "@/lib/env";

const bodySchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  body: z.string().min(10).max(4000),
  title: z.string().max(200).optional(),
  locale: z.string().min(2).max(5),
  pilotDisplayName: z.string().min(2).max(80).optional(),
});

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const product = await getProductById(parsed.data.productId);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    const allowPilot = canSubmitReviewWithoutAuth() && !isGoogleAuthConfigured();
    if (!allowPilot) {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    }
    if (!parsed.data.pilotDisplayName) {
      return NextResponse.json(
        { error: "pilotDisplayName required in demo pilot mode" },
        { status: 400 },
      );
    }
  }

  const displayName =
    sessionUser?.name ?? parsed.data.pilotDisplayName ?? "SIAN User";

  const result = await submitReview({
    productId: parsed.data.productId,
    userId: sessionUser?.id ?? null,
    displayName,
    rating: parsed.data.rating,
    body: parsed.data.body,
    title: parsed.data.title,
    locale: parsed.data.locale,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({
    id: result.id,
    moderationStatus: result.status,
    message:
      "Review submitted for moderation — published only after approval.",
  });
}