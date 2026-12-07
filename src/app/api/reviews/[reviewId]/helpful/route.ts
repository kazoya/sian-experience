import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/api/guards";
import { markReviewHelpful } from "@/lib/services/reviews";
import { getEnv } from "@/lib/env";

type RouteContext = { params: Promise<{ reviewId: string }> };

export async function POST(_request: Request, context: RouteContext) {
  const { reviewId } = await context.params;
  const sessionUser = await getSessionUser();
  const cookieStore = await cookies();
  let anonKey = cookieStore.get("sian_anon_id")?.value ?? null;

  if (!sessionUser && getEnv().SIAN_DEMO_MODE) {
    if (!anonKey) {
      anonKey = crypto.randomUUID();
      cookieStore.set("sian_anon_id", anonKey, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
      });
    }
  }

  const result = await markReviewHelpful({
    reviewId,
    userId: sessionUser?.id ?? null,
    anonKey,
  });

  if (!result.ok) {
    const status = result.error === "Sign in required" ? 401 : 404;
    return NextResponse.json({ error: result.error }, { status });
  }

  return NextResponse.json(result);
}