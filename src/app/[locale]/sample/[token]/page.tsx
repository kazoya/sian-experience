import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  getSampleByToken,
  recordSampleScan,
} from "@/lib/services/samples";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { WhatsAppOrderButton } from "@/components/commerce/whatsapp-order-button";
import { getEnv } from "@/lib/env";
import { FeedbackSection } from "@/components/feedback/feedback-section";

export default async function SampleLandingPage({
  params,
}: PageProps<"/[locale]/sample/[token]">) {
  const { locale, token } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("sample");

  const sample = await getSampleByToken(token);
  if (!sample) notFound();

  const h = await headers();
  await recordSampleScan(token, {
    userAgent: h.get("user-agent") ?? undefined,
    referrer: h.get("referer") ?? undefined,
    locale,
  });

  const product = sample.product;
  const campaign = sample.campaign;
  const name = locale === "ar" ? product.nameAr : product.nameEn;
  const env = getEnv();
  const formUrl =
    locale === "ar"
      ? campaign.googleFormUrlAr
      : campaign.googleFormUrlEn;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {sample.isTestData && (
        <div className="mb-4 rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-2 text-sm text-amber-100">
          {t("testBanner")}
        </div>
      )}
      <Badge className="mb-3" variant="secondary">
        {locale === "ar" ? campaign.nameAr : campaign.nameEn}
      </Badge>
      <h1 className="text-2xl font-bold text-white">{t("welcomeTitle")}</h1>
      <p className="mt-3 text-slate-200">{t("welcomeBody")}</p>

      <section className="sian-glass mt-8 space-y-3 rounded-2xl p-5">
        <h2 className="text-lg font-semibold">{name}</h2>
        <p className="text-sm text-slate-300">
          {locale === "ar" ? product.descriptionAr : product.descriptionEn}
        </p>
        <p className="text-sm">
          <strong>{locale === "ar" ? "طريقة الاستخدام" : "Usage"}:</strong>{" "}
          {locale === "ar" ? product.usageAr : product.usageEn}
        </p>
        <p className="text-sm text-cyan-100/90">
          <strong>{locale === "ar" ? "تعليمات السلامة" : "Safety"}:</strong>{" "}
          {locale === "ar" ? product.safetyAr : product.safetyEn}
        </p>
        <Link
          href={`/${locale}/products/${"slug" in product && product.slug ? product.slug : "sian-laundry-powder-placeholder"}`}
          className={cn(
            buttonVariants({ size: "lg" }),
            "w-full sm:w-auto inline-flex",
          )}
        >
          {locale === "ar" ? "صفحة المنتج والمجتمع" : "Product & community page"}
        </Link>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">{t("feedback")}</h2>
        <FeedbackSection
          locale={locale}
          formUrl={formUrl}
          embedHtml={
            locale === "ar"
              ? campaign.googleFormEmbedAr
              : campaign.googleFormEmbedEn
          }
          sampleToken={token}
          campaignId={campaign.id}
          productId={product.id}
        />
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">{t("purchase")}</h2>
        <WhatsAppOrderButton
          locale={locale}
          productName={name}
          variants={
            "variants" in product
              ? (product.variants as Array<{
                  id: string;
                  labelAr: string;
                  labelEn: string;
                }>)
              : [
                  {
                    id: "var_small",
                    labelAr: "حجم تجريبي",
                    labelEn: "Pilot size",
                  },
                ]
          }
          whatsappNumber={env.SIAN_WHATSAPP_NUMBER}
          campaignAttribution={sample.id}
        />
      </section>
    </div>
  );
}