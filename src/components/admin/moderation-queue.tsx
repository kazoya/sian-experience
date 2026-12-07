"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Item = {
  id: string;
  productId: string;
  rating: number;
  body: string;
  displayName: string;
  locale: string;
  createdAt: string;
};

export function ModerationQueue({ locale }: { locale: string }) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/moderation/reviews");
      if (!res.ok) return;
      const data = (await res.json()) as { items: Item[] };
      setItems(
        data.items.map((i) => ({
          ...i,
          createdAt:
            typeof i.createdAt === "string"
              ? i.createdAt
              : new Date(i.createdAt).toISOString(),
        })),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function moderate(reviewId: string, status: "approved" | "rejected") {
    const res = await fetch(`/api/admin/moderation/reviews/${reviewId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      toast.error(locale === "ar" ? "فشل التحديث" : "Update failed");
      return;
    }
    toast.success(status === "approved" ? "Approved" : "Rejected");
    setItems((prev) => prev.filter((i) => i.id !== reviewId));
  }

  if (loading) {
    return (
      <p className="text-sm text-slate-300">
        {locale === "ar" ? "جاري التحميل…" : "Loading…"}
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <p className="text-sm text-slate-300">
        {locale === "ar" ? "لا مراجعات بانتظار الاعتماد." : "No pending reviews."}
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.id} className="sian-glass rounded-xl p-4 text-sm">
          <div className="flex flex-wrap gap-2 text-slate-300">
            <span className="font-semibold text-slate-100">{item.displayName}</span>
            <span>{item.rating}★</span>
            <span className="text-xs text-slate-500">{item.productId}</span>
          </div>
          <p className="mt-2 text-slate-200">{item.body}</p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={() => moderate(item.id, "approved")}>
              {locale === "ar" ? "اعتماد" : "Approve"}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => moderate(item.id, "rejected")}
            >
              {locale === "ar" ? "رفض" : "Reject"}
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}