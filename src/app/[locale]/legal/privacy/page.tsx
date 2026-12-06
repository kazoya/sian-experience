import { setRequestLocale } from "next-intl/server";

export default async function PrivacyPage({
  params,
}: PageProps<"/[locale]/legal/privacy">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const ar = locale === "ar";
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 prose prose-invert prose-sm">
      <h1>{ar ? "مسودة سياسة الخصوصية" : "Privacy policy draft"}</h1>
      <p>
        {ar
          ? "هذه مسودة للمراجعة القانونية والمصنعية قبل الإطلاق العام. لا تجمع المنصة بيانات شخصية غير ضرورية عبر نماذج الملاحظات."
          : "Draft for legal and manufacturer review before public launch. The platform does not collect unnecessary personal data via feedback forms."}
      </p>
      <p>
        {ar
          ? "لا تُعرض رسائل Google للعامة. المراجعات الخاصة لا تُنشر دون موافقة صريحة."
          : "Google emails are never shown publicly. Private feedback is not published without explicit consent."}
      </p>
    </article>
  );
}