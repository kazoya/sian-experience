import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function buildPrefilledUrl(
  base: string,
  fields: Record<string, string>,
): string {
  if (!base) return "";
  try {
    const url = new URL(base);
    for (const [key, value] of Object.entries(fields)) {
      url.searchParams.set(`entry.${key}`, value);
    }
    return url.toString();
  } catch {
    return base;
  }
}

export function FeedbackSection({
  locale,
  formUrl,
  embedHtml,
  sampleToken,
  campaignId,
  productId,
}: {
  locale: string;
  formUrl?: string | null;
  embedHtml?: string | null;
  sampleToken: string;
  campaignId: string;
  productId: string;
}) {
  const prefillNote =
    locale === "ar"
      ? "القيم المُسبقة قابلة للتعديل — نتحقق منها على الخادم ولا نثق بها كمصدر وحيد."
      : "Prefilled values are editable — we validate server-side and do not trust them alone.";

  if (!formUrl && !embedHtml) {
    return (
      <div className="rounded-xl border border-dashed border-white/20 p-4 text-sm text-slate-300">
        <p>
          {locale === "ar"
            ? "رابط Google Form غير مُكوَّن بعد. استخدم زر الاختبار أو راجع GOOGLE_FORMS_SETUP.md."
            : "Google Form URL not configured. Use the mock test endpoint or see GOOGLE_FORMS_SETUP.md."}
        </p>
        <Link
          href={`/api/integrations/mock-feedback?sample=${sampleToken}`}
          className={cn(
            buttonVariants({ variant: "secondary" }),
            "mt-3 inline-flex",
          )}
        >
          {locale === "ar" ? "إرسال تجريبي (واضح التوسيم)" : "Send mock test submission"}
        </Link>
        <p className="mt-2 text-xs text-slate-400">{prefillNote}</p>
      </div>
    );
  }

  const prefilled = formUrl
    ? buildPrefilledUrl(formUrl, {
        sample_ref: sampleToken,
        campaign_id: campaignId,
        product_id: productId,
      })
    : "";

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-400">{prefillNote}</p>
      {embedHtml ? (
        <div
          className="overflow-hidden rounded-xl border border-white/10 bg-white"
          dangerouslySetInnerHTML={{ __html: embedHtml }}
        />
      ) : null}
      {prefilled && (
        <a
          href={prefilled}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants(), "w-full sm:w-auto inline-flex")}
        >
          {locale === "ar" ? "فتح نموذج الملاحظات" : "Open feedback form"}
        </a>
      )}
    </div>
  );
}