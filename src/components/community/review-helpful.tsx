"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function ReviewHelpfulButton({
  reviewId,
  initialCount,
  locale,
}: {
  reviewId: string;
  initialCount: number;
  locale: string;
}) {
  const [count, setCount] = useState(initialCount);
  const [pending, setPending] = useState(false);

  async function vote() {
    setPending(true);
    try {
      const res = await fetch(`/api/reviews/${reviewId}/helpful`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        error?: string;
        helpfulCount?: number;
        alreadyVoted?: boolean;
      };
      if (!res.ok) {
        toast.error(data.error ?? "Failed");
        return;
      }
      if (typeof data.helpfulCount === "number") {
        setCount(data.helpfulCount);
      }
      if (data.alreadyVoted) {
        toast.message(
          locale === "ar" ? "سجّلت مسبقاً" : "Already marked helpful",
        );
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={pending}
      onClick={vote}
    >
      {locale === "ar" ? "مفيد" : "Helpful"} ({count})
    </Button>
  );
}