import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, canSubmitReviewWithoutAuth } from "@/lib/api/guards";
import { submitContentReport } from "@/lib/services/reviews";

const bodySchema = z.object({
  targetType: z.enum(["review", "comment"]),
  targetId: z.string().min(1),
  reason: z.string().min(5).max(500),
});

export async function POST(request: Request) {
  const sessionUser = await getSessionUser();
  if (!sessionUser && !canSubmitReviewWithoutAuth()) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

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

  const result = await submitContentReport({
    ...parsed.data,
    reporterUserId: sessionUser?.id ?? null,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ id: result.id, status: "pending" });
}