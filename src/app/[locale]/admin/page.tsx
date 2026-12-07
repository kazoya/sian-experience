import { redirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { auth } from "@/auth";
import { canAccessExecutiveDashboard } from "@/lib/roles";
import type { Role } from "@/lib/roles";
import { getExecutiveMetrics, listCampaignsForDashboard } from "@/lib/services/analytics";
import { DashboardCharts } from "@/components/admin/dashboard-charts";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDb } from "@/db";
import { analyzeFeedbackRuleBased } from "@/lib/ai/feedback-analysis";
import { feedbackSubmissions } from "@/db/schema";
import Link from "next/link";
import { getEnv } from "@/lib/env";

export default async function AdminDashboardPage({
  params,
}: PageProps<"/[locale]/admin">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const session = await auth();
  const role = (session?.user?.role ?? "anonymous") as Role;
  const env = getEnv();
  if (!canAccessExecutiveDashboard(role) && !env.SIAN_DEMO_MODE) {
    redirect(`/${locale}`);
  }

  const metrics = await getExecutiveMetrics();
  const campaigns = await listCampaignsForDashboard();

  const db = getDb();
  let aiInsight = analyzeFeedbackRuleBased([]);
  if (db) {
    const rows = await db.select().from(feedbackSubmissions).limit(200);
    aiInsight = analyzeFeedbackRuleBased(rows);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">
          {locale === "ar" ? "لوحة الإدارة التنفيذية" : "Executive dashboard"}
        </h1>
        {metrics.isDemo && (
          <Badge variant="secondary">
            {locale === "ar" ? "وضع تجريبي بدون قاعدة بيانات" : "Demo mode (no database)"}
          </Badge>
        )}
      </div>

      <MetricsGrid metrics={metrics} locale={locale} />
      <ChartsSection metrics={metrics} />

      <section className="mt-8 grid gap-4 lg:grid-cols-2">
        <Card className="sian-glass text-slate-50">
          <CardHeader>
            <CardTitle className="text-base">
              {locale === "ar" ? "الحملات" : "Campaigns"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {campaigns.length === 0 ? (
              <p>{locale === "ar" ? "شغّل db:seed بعد إعداد Neon." : "Run db:seed after Neon setup."}</p>
            ) : (
              campaigns.map((c) => (
                <div key={c.id} className="rounded-lg border border-white/10 p-3">
                  <p className="font-medium">
                    {locale === "ar" ? c.nameAr : c.nameEn}
                  </p>
                  <p className="text-slate-400">{c.status} · {c.distributionArea}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
        <Card className="sian-glass text-slate-50">
          <CardHeader>
            <CardTitle className="text-base">
              {locale === "ar" ? "توصيات (قواعد)" : "Recommendations (rule-based)"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-slate-200">
            <p>{locale === "ar" ? aiInsight.summaryAr : aiInsight.summaryEn}</p>
            <p className="text-xs text-cyan-200/80">{aiInsight.payload.note}</p>
          </CardContent>
        </Card>
      </section>

      <section className="mt-8 flex flex-wrap gap-3">
        <Link
          className="rounded-md bg-cyan-500/20 px-3 py-2 text-sm text-cyan-100 hover:bg-cyan-500/30"
          href={`/${locale}/admin/moderation`}
        >
          {locale === "ar" ? "اعتماد المراجعات" : "Review moderation"}
        </Link>
        <Link
          className="rounded-md border border-white/15 px-3 py-2 text-sm hover:bg-white/5"
          href="/api/admin/export/metrics"
        >
          {locale === "ar" ? "تصدير مؤشرات CSV" : "Export metrics CSV"}
        </Link>
        <Link
          className="rounded-md bg-cyan-500/20 px-3 py-2 text-sm text-cyan-100 hover:bg-cyan-500/30"
          href={`/api/admin/qr/sample_demo_01?format=pdf&locale=${locale}`}
        >
          {locale === "ar" ? "تنزيل ملصق QR تجريبي PDF" : "Download sample QR label PDF"}
        </Link>
        <Link
          className="rounded-md border border-white/15 px-3 py-2 text-sm hover:bg-white/5"
          href="/api/integrations/mock-feedback"
        >
          {locale === "ar" ? "اختبار تكامل الملاحظات" : "Test feedback integration"}
        </Link>
      </section>
    </div>
  );
}

function MetricsGrid({
  metrics,
  locale,
}: {
  metrics: Awaited<ReturnType<typeof getExecutiveMetrics>>;
  locale: string;
}) {
  const items = [
    { label: locale === "ar" ? "عينات" : "Samples", value: metrics.samplesGenerated },
    { label: locale === "ar" ? "مسح فريد" : "Unique scans", value: metrics.uniqueSamplesScanned },
    { label: locale === "ar" ? "إجمالي المسح" : "Total scans", value: metrics.totalQrScans },
    { label: locale === "ar" ? "ملاحظات" : "Feedback", value: metrics.feedbackSubmissions },
    {
      label: locale === "ar" ? "تقييم عام" : "Avg rating",
      value: metrics.avgOverallRating?.toFixed(2) ?? "—",
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {items.map((item) => (
        <Card key={item.label} className="sian-glass text-slate-50">
          <CardContent className="p-4">
            <p className="text-xs text-slate-400">{item.label}</p>
            <p className="text-xl font-semibold">{item.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function ChartsSection({
  metrics,
}: {
  metrics: Awaited<ReturnType<typeof getExecutiveMetrics>>;
}) {
  return <DashboardCharts metrics={metrics} />;
}