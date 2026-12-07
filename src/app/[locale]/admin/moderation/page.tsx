import { redirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import Link from "next/link";
import { auth } from "@/auth";
import { canModerateContent } from "@/lib/roles";
import type { Role } from "@/lib/roles";
import { getEnv } from "@/lib/env";
import { ModerationQueue } from "@/components/admin/moderation-queue";

export default async function ModerationPage({
  params,
}: PageProps<"/[locale]/admin/moderation">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const session = await auth();
  const role = (session?.user?.role ?? "anonymous") as Role;
  const demoMode = getEnv().SIAN_DEMO_MODE;

  if (!canModerateContent(role) && !demoMode) {
    redirect(`/${locale}/admin`);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">
          {locale === "ar" ? "اعتماد المراجعات" : "Review moderation"}
        </h1>
        <Link
          href={`/${locale}/admin`}
          className="text-sm text-cyan-200 hover:underline"
        >
          {locale === "ar" ? "← لوحة الإدارة" : "← Dashboard"}
        </Link>
      </div>
      <p className="mb-4 text-sm text-slate-300">
        {locale === "ar"
          ? "لا تُنشر مراجعات المستخدمين إلا بعد الاعتماد اليدوي."
          : "User reviews publish only after manual approval."}
      </p>
      <ModerationQueue locale={locale} />
    </div>
  );
}