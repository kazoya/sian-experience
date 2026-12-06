"use client";

import { useMemo, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

type Variant = { id: string; labelAr: string; labelEn: string };

export function WhatsAppOrderButton({
  locale,
  productName,
  variants,
  whatsappNumber,
  campaignAttribution,
}: {
  locale: string;
  productName: string;
  variants: Variant[];
  whatsappNumber?: string;
  campaignAttribution?: string;
}) {
  const [variantId, setVariantId] = useState(variants[0]?.id ?? "");
  const [qty, setQty] = useState(1);
  const [area, setArea] = useState("");

  const variant = variants.find((v) => v.id === variantId);
  const message = useMemo(() => {
    const size =
      locale === "ar" ? variant?.labelAr : variant?.labelEn ?? "";
    const lines =
      locale === "ar"
        ? [
            "مرحباً، أود الاستفسار عن شراء منتج سيان:",
            `المنتج: ${productName}`,
            `الحجم: ${size}`,
            `الكمية: ${qty}`,
            `منطقة التوصيل: ${area || "(يرجى التحديد)"}`,
            "ملاحظة: هذا استفسار وليس تأكيد سعر أو طلب مدفوع.",
            campaignAttribution
              ? `مرجع الحملة (داخلي): ${campaignAttribution}`
              : "",
          ]
        : [
            "Hello, I would like to inquire about purchasing SIAN:",
            `Product: ${productName}`,
            `Size: ${size}`,
            `Quantity: ${qty}`,
            `Delivery area: ${area || "(please specify)"}`,
            "Note: This is an inquiry, not a confirmed price or paid order.",
            campaignAttribution
              ? `Campaign ref (internal): ${campaignAttribution}`
              : "",
          ];
    return lines.filter(Boolean).join("\n");
  }, [locale, productName, variant, qty, area, campaignAttribution]);

  if (!whatsappNumber) {
    return (
      <p className="text-sm text-amber-200">
        {locale === "ar"
          ? "رقم واتساب المعتمد غير مُكوَّن بعد (SIAN_WHATSAPP_NUMBER)."
          : "Approved WhatsApp number not configured yet (SIAN_WHATSAPP_NUMBER)."}
      </p>
    );
  }

  const href = `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;

  return (
    <div className="sian-glass space-y-3 rounded-xl p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label>{locale === "ar" ? "الحجم" : "Package size"}</Label>
          <Select
            value={variantId}
            onValueChange={(value) => setVariantId(value ?? "")}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {variants.map((v) => (
                <SelectItem key={v.id} value={v.id}>
                  {locale === "ar" ? v.labelAr : v.labelEn}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label>{locale === "ar" ? "الكمية" : "Quantity"}</Label>
          <Input
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(Number(e.target.value) || 1)}
          />
        </div>
      </div>
      <div className="space-y-1">
        <Label>{locale === "ar" ? "منطقة التوصيل" : "Delivery area"}</Label>
        <Input value={area} onChange={(e) => setArea(e.target.value)} />
      </div>
      <pre className="max-h-40 overflow-auto rounded-md bg-black/30 p-3 text-xs text-slate-200 whitespace-pre-wrap">
        {message}
      </pre>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(buttonVariants(), "w-full inline-flex")}
      >
        WhatsApp
      </a>
    </div>
  );
}