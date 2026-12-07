"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type Props = {
  productId: string;
  locale: string;
  isSignedIn: boolean;
  allowPilotName: boolean;
};

export function ReviewCompose({
  productId,
  locale,
  isSignedIn,
  allowPilotName,
}: Props) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [pilotDisplayName, setPilotDisplayName] = useState("");
  const [pending, setPending] = useState(false);

  const labels =
    locale === "ar"
      ? {
          title: "اكتب مراجعتك",
          hint: "تُراجع المراجعات قبل النشر — لا نُنشئ تقييمات وهمية.",
          rating: "التقييم",
          body: "تجربتك",
          name: "اسمك للتجربة",
          submit: "إرسال للمراجعة",
          signIn: "سجّل الدخول عبر Google لنشر مراجعة موثّقة.",
        }
      : {
          title: "Write your review",
          hint: "Reviews are moderated before publish — we do not generate fake ratings.",
          rating: "Rating",
          body: "Your experience",
          name: "Display name (pilot)",
          submit: "Submit for moderation",
          signIn: "Sign in with Google for an attributed review.",
        };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating,
          body,
          locale,
          ...(allowPilotName && !isSignedIn
            ? { pilotDisplayName: pilotDisplayName.trim() }
            : {}),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed");
        return;
      }
      toast.success(
        locale === "ar"
          ? "شُكرت — بانتظار اعتماد الإدارة."
          : "Thanks — pending moderator approval.",
      );
      setBody("");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  if (!isSignedIn && !allowPilotName) {
    return (
      <p className="text-sm text-slate-300">
        {labels.signIn}
      </p>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="sian-glass space-y-3 rounded-xl p-4"
    >
      <div>
        <h3 className="font-medium">{labels.title}</h3>
        <p className="text-xs text-slate-400">{labels.hint}</p>
      </div>
      {allowPilotName && !isSignedIn && (
        <div className="space-y-1">
          <Label htmlFor="pilot-name">{labels.name}</Label>
          <Input
            id="pilot-name"
            value={pilotDisplayName}
            onChange={(e) => setPilotDisplayName(e.target.value)}
            required
            maxLength={80}
            className="bg-white/5"
          />
        </div>
      )}
      <div className="space-y-1">
        <Label htmlFor="review-rating">{labels.rating}</Label>
        <select
          id="review-rating"
          className="w-full rounded-md border border-white/15 bg-white/5 px-3 py-2 text-sm"
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
        >
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} ★
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="review-body">{labels.body}</Label>
        <Textarea
          id="review-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
          minLength={10}
          maxLength={4000}
          rows={4}
          className="bg-white/5"
        />
      </div>
      <Button type="submit" disabled={pending}>
        {labels.submit}
      </Button>
    </form>
  );
}