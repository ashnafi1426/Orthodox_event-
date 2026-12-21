"use client";

import * as React from "react";
import Link from "next/link";
import { saveSiteSettingAction } from "@/modules/content/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/admin/ToastContext";

export interface TranslationGapRow {
  entity: string;
  id: string;
  label: string;
  missingLocales: Array<"en" | "am" | "om">;
  editHref: string;
}

export function LanguagesDashboard({
  gaps,
  initialOverrides,
}: {
  gaps: TranslationGapRow[];
  initialOverrides: string;
}) {
  const { addToast } = useToast();
  const [localeFilter, setLocaleFilter] = React.useState<
    "ALL" | "en" | "am" | "om"
  >("ALL");
  const [overridesJson, setOverridesJson] = React.useState(initialOverrides);
  const [saving, setSaving] = React.useState(false);

  const filteredGaps = gaps.filter(
    (g) => localeFilter === "ALL" || g.missingLocales.includes(localeFilter)
  );

  const handleSaveOverrides = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const parsed = JSON.parse(overridesJson) as Record<string, unknown>;
      const res = await saveSiteSettingAction(
        "languages",
        "i18n_overrides",
        parsed
      );
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
    } catch {
      addToast({
        title: "Invalid JSON in UI string overrides.",
        tone: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-dark-espresso text-xl font-medium">
              Missing Translations
            </h2>
            <p className="text-dark-espresso-muted text-xs">
              Entities missing one or more required locale translations.
            </p>
          </div>
          <Select
            aria-label="Filter by missing locale"
            value={localeFilter}
            onChange={(e) =>
              setLocaleFilter(e.target.value as "ALL" | "en" | "am" | "om")
            }
            className="w-44"
          >
            <option value="ALL">All Locales</option>
            <option value="en">Missing EN</option>
            <option value="am">Missing አማርኛ</option>
            <option value="om">Missing Afaan Oromoo</option>
          </Select>
        </div>

        {filteredGaps.length === 0 ? (
          <p className="text-dark-espresso-muted text-sm">
            All tracked entities have complete translations for this filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-warm-ivory-border text-dark-espresso-muted border-b text-xs uppercase">
                  <th className="py-2 pr-4">Entity</th>
                  <th className="py-2 pr-4">Item</th>
                  <th className="py-2 pr-4">Missing Locales</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-warm-ivory-muted divide-y">
                {filteredGaps.map((row) => (
                  <tr key={`${row.entity}-${row.id}`}>
                    <td className="text-dark-espresso-muted py-2.5 pr-4 text-xs font-medium">
                      {row.entity}
                    </td>
                    <td className="text-dark-espresso py-2.5 pr-4">
                      {row.label}
                    </td>
                    <td className="py-2.5 pr-4">
                      <div className="flex gap-1">
                        {row.missingLocales.map((loc) => (
                          <Badge key={loc} variant="wine">
                            {loc.toUpperCase()}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="py-2.5 text-right">
                      <Link
                        href={row.editHref}
                        className="text-royal-wine text-xs font-medium hover:underline"
                      >
                        Translate
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
        <div>
          <h2 className="text-dark-espresso text-xl font-medium">
            UI String Overrides (DB)
          </h2>
          <p className="text-dark-espresso-muted text-xs">
            Optional runtime overrides for <code>messages/*.json</code> keys
            stored in <code>SiteSetting</code> (<code>i18n_overrides</code>).
          </p>
        </div>

        <form onSubmit={handleSaveOverrides} className="space-y-4">
          <Textarea
            rows={10}
            className="font-mono text-xs"
            value={overridesJson}
            onChange={(e) => setOverridesJson(e.target.value)}
          />
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? "Saving..." : "Save UI Overrides"}
          </Button>
        </form>
      </section>
    </div>
  );
}
