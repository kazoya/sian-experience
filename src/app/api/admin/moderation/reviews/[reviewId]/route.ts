import { NextResponse } from "next/server";
import { z } from "zod";
import { requireModerator } from "@/lib/api/guards";
import { setReviewModeration } from "@/lib/services/reviews";

const bodySchema = z.object({
  status: z.enum(["approved", "rejected"]),
});

type RouteContext = { params: Promise<{ reviewId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const mod = await requireModerator();
  if (!mod) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { reviewId } = await context.params;
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  const result = await setReviewModeration(reviewId, parsed.data.status);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 404 });
  }

  return NextResponse.json({ ok: true, reviewId, status: parsed.data.status });
}