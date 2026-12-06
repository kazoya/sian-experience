import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_PRODUCT, DEMO_SAMPLES } from "@/data/demo-store";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const demoToken = DEMO_SAMPLES[0]?.publicToken;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <section className="grid gap-8 lg:grid-cols-2 lg:items-center">
        <div className="space-y-5">
          <p className="sian-eyebrow animate-sian-rise">SIAN Experience OS</p>
          <h1 className="animate-sian-rise-delay-1 text-3xl font-bold leading-tight text-white sm:text-4xl">
            {t("heroTitle")}
          </h1>
          <p className="text-base text-slate-200/90">{t("heroSubtitle")}</p>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/${locale}/products`}
              className={cn(buttonVariants({ size: "lg" }))}
            >
              {t("ctaProducts")}
            </Link>
            {demoToken && (
              <Link
                href={`/${locale}/sample/${demoToken}`}
                className={cn(buttonVariants({ size: "lg", variant: "secondary" }))}
              >
                {t("ctaPilot")}
              </Link>
            )}
          </div>
        </div>
        <Card className="sian-glass sian-glass-interactive text-slate-50">
          <CardHeader>
            <CardTitle className="text-lg">
              {locale === "ar" ? "رحلة العميل" : "Customer journey"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-slate-200">
            <p>QR → Product experience → Feedback → Community → WhatsApp inquiry → Verified order</p>
            <p className="text-cyan-200/90">
              {locale === "ar"
                ? "البيانات التجريبية مُوسومة بوضوح حتى اعتماد الحملة الحقيقية."
                : "Test data is clearly labeled until the live pilot is approved."}
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-xl font-semibold">
          {locale === "ar" ? "منتج تجريبي" : "Pilot product placeholder"}
        </h2>
        <Card className="sian-glass overflow-hidden">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <div className="h-28 w-full max-w-[140px] rounded-lg bg-gradient-to-br from-cyan-400/30 to-slate-900/40 sm:h-32" />
            <div className="flex-1">
              <h3 className="font-semibold">
                {locale === "ar" ? DEMO_PRODUCT.nameAr : DEMO_PRODUCT.nameEn}
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                {locale === "ar"
                  ? DEMO_PRODUCT.descriptionAr
                  : DEMO_PRODUCT.descriptionEn}
              </p>
              <Link
                href={`/${locale}/products/${DEMO_PRODUCT.slug}`}
                className={cn(buttonVariants({ variant: "outline" }), "mt-3 inline-flex")}
              >
                {locale === "ar" ? "عرض التفاصيل" : "View details"}
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}