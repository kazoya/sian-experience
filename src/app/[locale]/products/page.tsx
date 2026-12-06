import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { listProducts } from "@/lib/services/products";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ProductsPage({
  params,
}: PageProps<"/[locale]/products">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const products = await listProducts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">
        {locale === "ar" ? "كتالوج المنتجات" : "Product catalog"}
      </h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <Card key={p.id} className="sian-glass text-slate-50">
            <CardHeader className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-base">
                  {locale === "ar" ? p.nameAr : p.nameEn}
                </CardTitle>
                {p.isTestData && (
                  <Badge variant="secondary">
                    {locale === "ar" ? "تجريبي" : "Test"}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <p className="line-clamp-3 text-sm text-slate-300">
                {locale === "ar" ? p.descriptionAr : p.descriptionEn}
              </p>
              <Link
                href={`/${locale}/products/${p.slug}`}
                className="mt-4 inline-block text-sm font-medium text-cyan-300 hover:text-cyan-200"
              >
                {locale === "ar" ? "التفاصيل ←" : "Details →"}
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}