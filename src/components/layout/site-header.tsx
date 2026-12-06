import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { auth, signIn, signOut } from "@/auth";
import { canAccessExecutiveDashboard } from "@/lib/roles";
import type { Role } from "@/lib/roles";
import { getEnv } from "@/lib/env";

export async function SiteHeader({ locale }: { locale: string }) {
  const t = await getTranslations();
  const session = await auth();
  const role = (session?.user?.role ?? "anonymous") as Role;
  const demoMode = getEnv().SIAN_DEMO_MODE;

  return (
    <header className="sian-header sticky top-0 z-40">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href={`/${locale}`} className="flex flex-col leading-tight">
          <span className="text-sm font-semibold tracking-wide text-cyan-200">
            {t("brand.name")}
          </span>
          <span className="text-xs text-slate-300">{t("brand.slogan")}</span>
        </Link>
        <nav className="flex items-center gap-2 text-sm">
          <Link
            href={`/${locale}/products`}
            className="rounded-md px-2 py-1 text-slate-100 hover:bg-white/10"
          >
            {t("nav.products")}
          </Link>
          {(canAccessExecutiveDashboard(role) || demoMode) && (
            <Link
              href={`/${locale}/admin`}
              className="rounded-md px-2 py-1 text-slate-100 hover:bg-white/10"
            >
              {t("nav.admin")}
            </Link>
          )}
          <Link
            href={locale === "ar" ? "/en" : "/ar"}
            className="rounded-md px-2 py-1 text-cyan-200 hover:bg-white/10"
          >
            {locale === "ar" ? "EN" : "ع"}
          </Link>
          {session?.user ? (
            <form
              action={async () => {
                "use server";
                await signOut();
              }}
            >
              <Button type="submit" size="sm" variant="secondary">
                {t("nav.signOut")}
              </Button>
            </form>
          ) : (
            <form
              action={async () => {
                "use server";
                await signIn("google");
              }}
            >
              <Button type="submit" size="sm">
                {t("nav.signIn")}
              </Button>
            </form>
          )}
        </nav>
      </div>
    </header>
  );
}