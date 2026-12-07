import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getProductBySlug } from "@/lib/services/products";
import { Badge } from "@/components/ui/badge";
import { WhatsAppOrderButton } from "@/components/commerce/whatsapp-order-button";
import { getEnv, isGoogleAuthConfigured } from "@/lib/env";
import Image from "next/image";
import { auth } from "@/auth";
import { ReviewCompose } from "@/components/community/review-compose";
import { ReviewHelpfulButton } from "@/components/community/review-helpful";

export default async function ProductDetailPage({
  params,
}: PageProps<"/[locale]/products/[slug]">) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const name = locale === "ar" ? product.nameAr : product.nameEn;
  const env = getEnv();
  const session = await auth();
  const allowPilotName =
    env.SIAN_DEMO_MODE && !isGoogleAuthConfigured();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="sian-glass relative aspect-square overflow-hidden rounded-2xl">
          <Image
            src={product.images[0] ?? "/products/placeholder-powder.svg"}
            alt={`${name} — placeholder`}
            fill
            className="object-contain p-8"
          />
        </div>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">{name}</h1>
            {product.isTestData && (
              <Badge>{locale === "ar" ? "بيانات تجريبية" : "Test data"}</Badge>
            )}
          </div>
          <p className="text-slate-200">
            {locale === "ar" ? product.descriptionAr : product.descriptionEn}
          </p>
          <div className="grid gap-2 text-sm text-slate-300">
            <p>
              <strong>{locale === "ar" ? "العطر:" : "Fragrance:"}</strong>{" "}
              {locale === "ar" ? product.fragranceAr : product.fragranceEn}
            </p>
            <p>
              <strong>{locale === "ar" ? "الاستخدام:" : "Usage:"}</strong>{" "}
              {locale === "ar" ? product.usageAr : product.usageEn}
            </p>
            <p>
              <strong>{locale === "ar" ? "السلامة:" : "Safety:"}</strong>{" "}
              {locale === "ar" ? product.safetyAr : product.safetyEn}
            </p>
          </div>
          <div className="rounded-lg border border-cyan-400/20 bg-cyan-400/5 p-4">
            <p className="text-sm">
              {locale === "ar" ? "متوسط التقييم:" : "Average rating:"}{" "}
              {product.avgRating.toFixed(1)} / 5 ({product.publishedReviews.length}{" "}
              {locale === "ar" ? "مراجعة منشورة" : "published reviews"})
            </p>
            <div className="mt-2 flex gap-1">
              {product.ratingDistribution.map((count, i) => (
                <div key={i} className="flex-1 text-center text-xs">
                  <div className="h-16 rounded bg-white/10 relative">
                    <div
                      className="absolute bottom-0 w-full rounded bg-cyan-400/70"
                      style={{
                        height: `${product.publishedReviews.length ? (count / Math.max(...product.ratingDistribution, 1)) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span>{i + 1}★</span>
                </div>
              ))}
            </div>
          </div>
          <WhatsAppOrderButton
            locale={locale}
            productName={name}
            variants={product.variants}
            whatsappNumber={env.SIAN_WHATSAPP_NUMBER}
          />
        </div>
      </div>

      <section className="mt-10">
        <h2 className="mb-3 text-xl font-semibold">
          {locale === "ar" ? "الأسئلة الشائعة" : "FAQ"}
        </h2>
        <ProductFaqList items={product.faqs} locale={locale} />
      </section>

      <section className="mt-10 space-y-6">
        <h2 className="mb-3 text-xl font-semibold">
          {locale === "ar" ? "مراجعات المجتمع" : "Community reviews"}
        </h2>
        <ReviewCompose
          productId={product.id}
          locale={locale}
          isSignedIn={Boolean(session?.user)}
          allowPilotName={allowPilotName}
        />
        {product.publishedReviews.length === 0 ? (
          <p className="text-sm text-slate-300">
            {locale === "ar"
              ? "لا توجد مراجعات منشورة بعد — لا نُنشئ مراجعات وهمية."
              : "No published reviews yet — we do not generate fake reviews."}
          </p>
        ) : (
          <ul className="space-y-3">
            {product.publishedReviews.map((r) => (
              <li
                key={r.id}
                className="sian-glass rounded-xl p-4"
              >
                <ReviewCard review={r} locale={locale} reviewId={r.id} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function ProductFaqList({
  items,
  locale,
}: {
  items: Array<{
    questionAr: string;
    questionEn: string;
    answerAr: string;
    answerEn: string;
  }>;
  locale: string;
}) {
  return (
    <div className="space-y-3">
      {items.map((f, idx) => (
        <details key={idx} className="sian-glass rounded-lg p-4">
          <summary className="cursor-pointer font-medium">
            {locale === "ar" ? f.questionAr : f.questionEn}
          </summary>
          <p className="mt-2 text-sm text-slate-300">
            {locale === "ar" ? f.answerAr : f.answerEn}
          </p>
        </details>
      ))}
    </div>
  );
}

function ReviewCard({
  review,
  locale,
  reviewId,
}: {
  review: {
    rating: number;
    body: string;
    isVerifiedSample: boolean;
    helpfulCount: number;
    displayName: string;
  };
  locale: string;
  reviewId: string;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold">{review.displayName}</span>
        <span>{review.rating}★</span>
        {review.isVerifiedSample ? (
          <Badge variant="secondary">
            {locale === "ar" ? "عينة موثّقة" : "Verified sample"}
          </Badge>
        ) : (
          <Badge variant="outline">
            {locale === "ar" ? "غير موثّق" : "Unverified"}
          </Badge>
        )}
        <ReviewHelpfulButton
          reviewId={reviewId}
          initialCount={review.helpfulCount}
          locale={locale}
        />
      </div>
      <p className="mt-2 text-sm text-slate-200">{review.body}</p>
    </>
  );
}