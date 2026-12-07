import { NextResponse } from "next/server";
import { requireModerator } from "@/lib/api/guards";
import { getExecutiveMetrics } from "@/lib/services/analytics";

function toCsvRow(cells: (string | number | null)[]): string {
  return cells
    .map((c) => {
      const s = c === null ? "" : String(c);
      if (s.includes(",") || s.includes('"') || s.includes("\n")) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    })
    .join(",");
}

export async function GET() {
  const mod = await requireModerator();
  if (!mod) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const metrics = await getExecutiveMetrics();
  const headers = [
    "metric",
    "value",
    "isDemo",
  ];
  const rows: Array<[string, string | number | null, boolean]> = [
    ["samplesGenerated", metrics.samplesGenerated, metrics.isDemo],
    ["samplesDistributed", metrics.samplesDistributed, metrics.isDemo],
    ["uniqueSamplesScanned", metrics.uniqueSamplesScanned, metrics.isDemo],
    ["totalQrScans", metrics.totalQrScans, metrics.isDemo],
    ["feedbackSubmissions", metrics.feedbackSubmissions, metrics.isDemo],
    [
      "feedbackCompletionRate",
      metrics.feedbackCompletionRate,
      metrics.isDemo,
    ],
    ["avgOverallRating", metrics.avgOverallRating, metrics.isDemo],
    ["avgCleaning", metrics.avgCleaning, metrics.isDemo],
    ["avgFragrance", metrics.avgFragrance, metrics.isDemo],
    ["recommendRate", metrics.recommendRate, metrics.isDemo],
    ["purchaseIntentRate", metrics.purchaseIntentRate, metrics.isDemo],
    ["confirmedPurchaseRate", metrics.confirmedPurchaseRate, metrics.isDemo],
  ];

  const body = [
    toCsvRow(headers),
    ...rows.map((r) => toCsvRow([r[0], r[1], r[2] ? "true" : "false"])),
  ].join("\n");

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="sian-metrics-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}