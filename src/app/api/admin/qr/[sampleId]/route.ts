import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { getDb } from "@/db";
import { samples } from "@/db/schema";
import { canManageCampaigns } from "@/lib/roles";
import type { Role } from "@/lib/roles";
import { getAppBaseUrl } from "@/lib/env";
import { renderQrPng, renderQrPdfLabel, renderQrSvg } from "@/lib/qr";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ sampleId: string }> },
) {
  const session = await auth();
  const role = (session?.user?.role ?? "anonymous") as Role;
  if (!canManageCampaigns(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { sampleId } = await context.params;
  const url = new URL(request.url);
  const format = url.searchParams.get("format") ?? "png";
  const locale = url.searchParams.get("locale") ?? "ar";

  const db = getDb();
  let publicToken = sampleId;
  let caption = sampleId;
  if (db) {
    const row = await db.query.samples.findFirst({
      where: eq(samples.id, sampleId),
    });
    if (!row) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    publicToken = row.publicToken;
    caption = row.id;
  } else if (sampleId.startsWith("demo-")) {
    publicToken = sampleId;
  }

  const landing = `${getAppBaseUrl()}/${locale}/sample/${publicToken}`;

  if (format === "svg") {
    const svg = await renderQrSvg(landing);
    return new NextResponse(svg, {
      headers: { "Content-Type": "image/svg+xml" },
    });
  }
  if (format === "pdf") {
    const pdf = await renderQrPdfLabel(landing, caption);
    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="sian-qr-${publicToken.slice(0, 8)}.pdf"`,
      },
    });
  }

  const png = await renderQrPng(landing);
  return new NextResponse(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
}