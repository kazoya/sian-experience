import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Toaster } from "@/components/ui/sonner";
import { Cairo, Inter } from "next/font/google";
import "../globals.css";
import "@/styles/motion.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-latin" });
const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-arabic" });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as "ar" | "en")) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      data-locale={locale}
      className={`${inter.variable} ${cairo.variable} h-full`}
    >
      <body className="sian-shell">
        <NextIntlClientProvider messages={messages}>
          <SiteHeader locale={locale} />
          <main className="sian-glow flex-1">{children}</main>
          <SiteFooter locale={locale} />
          <Toaster />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}