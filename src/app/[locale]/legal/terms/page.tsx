import { setRequestLocale } from "next-intl/server";

export default async function TermsPage({
  params,
}: PageProps<"/[locale]/legal/terms">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const ar = locale === "ar";
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 prose prose-invert prose-sm">
      <h1>{ar ? "مسودة شروط الاستخدام" : "Terms of use draft"}</h1>
      <p>
        {ar
          ? "باستخدام المنصة فإنك توافق على شروط الخدمة المعتمدة من المصنّع. استفسارات واتساب ليست مبيعات مؤكدة حتى تحققها جهة مخوّلة."
          : "By using the platform you agree to manufacturer-approved terms. WhatsApp inquiries are not confirmed sales until verified by an authorized operator."}
      </p>
    </article>
  );
}