"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DashboardMetrics } from "@/lib/services/analytics";

export function DashboardCharts({ metrics }: { metrics: DashboardMetrics }) {
  const funnel = [
    { stage: "Samples", value: metrics.samplesGenerated },
    { stage: "Scanned", value: metrics.uniqueSamplesScanned },
    { stage: "Feedback", value: metrics.feedbackSubmissions },
  ];

  const rates = [
    {
      name: "Recommend",
      rate: (metrics.recommendRate ?? 0) * 100,
    },
    {
      name: "Purchase intent",
      rate: (metrics.purchaseIntentRate ?? 0) * 100,
    },
    {
      name: "Confirmed sales",
      rate: (metrics.confirmedPurchaseRate ?? 0) * 100,
    },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="sian-glass rounded-xl p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-100">
          Pilot funnel (counts)
        </h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={funnel}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="stage" stroke="#cbd5e1" />
            <YAxis stroke="#cbd5e1" allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="value" fill="#22d3ee" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="sian-glass rounded-xl p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-100">
          Rates (%) — intent ≠ confirmed sale
        </h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={rates}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="name" stroke="#cbd5e1" />
            <YAxis stroke="#cbd5e1" domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="rate" fill="#38bdf8" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}