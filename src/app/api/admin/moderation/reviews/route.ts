import { NextResponse } from "next/server";
import { requireModerator } from "@/lib/api/guards";
import { listPendingReviewsForModeration } from "@/lib/services/reviews";

export async function GET() {
  const mod = await requireModerator();
  if (!mod) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const items = await listPendingReviewsForModeration();
  return NextResponse.json({ items });
}