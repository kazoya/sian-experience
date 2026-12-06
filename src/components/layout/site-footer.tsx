import Link from "next/link";
import { getTranslations } from "next-intl/server";

export async function SiteFooter({ locale }: { locale: string }) {
  const t = await getTranslations();
  return (
    <footer className="sian-footer mt-auto px-4 py-8 text-sm text-slate-300">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p>{t("footer.placeholder")}</p>
        <div className="flex gap-4">
          <Link href={`/${locale}/legal/privacy`} className="hover:text-cyan-200">
            {t("footer.privacy")}
          </Link>
          <Link href={`/${locale}/legal/terms`} className="hover:text-cyan-200">
            {t("footer.terms")}
          </Link>
        </div>
      </div>
    </footer>
  );
}