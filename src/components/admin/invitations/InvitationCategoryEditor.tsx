"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { AppLocale } from "@/modules/i18n/routing";
import { saveInvitationCategoryAction } from "@/modules/invitations/admin-actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export interface AdminCategoryItem {
  id: string;
  slug: string;
  order: number;
  translations: Record<AppLocale, { title: string; description: string }>;
}

export function InvitationCategoryEditor({
  categories,
}: {
  categories: AdminCategoryItem[];
}) {
  const router = useRouter();
  const [items, setItems] = React.useState(categories);
  const [savingId, setSavingId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const updateTitle = (id: string, loc: AppLocale, value: string) => {
    setItems((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              translations: {
                ...c.translations,
                [loc]: { ...c.translations[loc], title: value },
              },
            }
          : c
      )
    );
  };

  const handleSave = async (cat: AdminCategoryItem) => {
    setSavingId(cat.id);
    setFeedback(null);
    const res = await saveInvitationCategoryAction({
      id: cat.id,
      slug: cat.slug,
      order: cat.order,
      translations: cat.translations,
    });
    setSavingId(null);
    setFeedback(res.message);
    router.refresh();
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <div className="border-antique-gold bg-warm-ivory-soft rounded-sm border px-4 py-3 text-sm">
          {feedback}
        </div>
      )}

      {items.map((cat) => (
        <div
          key={cat.id}
          className="border-warm-ivory-border bg-warm-ivory-soft space-y-3 rounded-sm border p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-dark-espresso-muted font-mono text-xs">
              /{cat.slug} (Order #{cat.order})
            </span>
            <Button
              type="button"
              size="md"
              variant="primary"
              disabled={savingId === cat.id}
              onClick={() => handleSave(cat)}
            >
              {savingId === cat.id ? "Saving..." : "Save Category"}
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {(["en", "am", "om"] as const).map((loc) => (
              <div key={loc}>
                <label className="mb-1 block text-xs font-semibold uppercase">
                  {loc.toUpperCase()} Title
                </label>
                <Input
                  lang={loc}
                  value={cat.translations[loc].title}
                  onChange={(e) => updateTitle(cat.id, loc, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
