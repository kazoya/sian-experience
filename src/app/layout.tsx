import type { Metadata, Viewport } from "next";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.nameEn} OS`,
    template: `%s | ${siteConfig.nameEn}`,
  },
  description: `${siteConfig.sloganEn} — Smart sampling, feedback, and community commerce (pilot). ${siteConfig.sloganAr}`,
  keywords: ["SIAN", "sampling", "QR", "Jordan", "تجربة سيان", "عينات"],
  openGraph: {
    title: siteConfig.nameEn,
    description: siteConfig.sloganEn,
    locale: "ar_JO",
    type: "website",
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "SIAN Experience" },
};

export const viewport: Viewport = {
  themeColor: "#0b1f3a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return children;
}