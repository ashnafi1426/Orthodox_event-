"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { saveInterfaceTextAction } from "@/modules/content/actions";
import type { AppLocale } from "@/modules/i18n/routing";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { RowActionMenu } from "@/components/admin/RowActionMenu";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { useAdminI18n } from "@/components/admin/AdminI18nContext";
import { useToast } from "@/components/admin/ToastContext";

export interface TranslationGapRow {
  entity: string;
  id: string;
  label: string;
  missingLocales: AppLocale[];
  editHref: string;
}

export interface InterfaceTextRow {
  key: string;
  original: Record<AppLocale, string>;
  edited: Partial<Record<AppLocale, string>>;
}

const LANGUAGES: Array<{ code: AppLocale; label: string }> = [
  { code: "en", label: "English" },
  { code: "am", label: "አማርኛ (Amharic)" },
  { code: "om", label: "Afaan Oromoo" },
];

const SECTION_LABELS: Record<string, string> = {
  common: "Shared buttons & labels",
  nav: "Main menu",
  home: "Homepage",
  about: "About Us",
  services: "Our Services",
  celebrations: "Orthodox Celebrations",
  weddings: "Weddings",
  portfolio: "Our Portfolio",
  invitations: "Digital Invitations",
  invite: "Guest invitation page & RSVP",
  resources: "Resources",
  contact: "Contact Us",
  forms: "Inquiry forms",
  errors: "Error messages",
  footer: "Footer",
  consent: "Cookie notice",
  seo: "Search engine texts",
};

const PAGE_SIZE = 20;

function sectionOf(key: string): string {
  return key.split(".")[0] ?? "";
}

function readableName(key: string): string {
  const name = key.split(".").slice(1).join(" ");
  const spaced = name.replace(/([a-z])([A-Z0-9])/g, "$1 $2").toLowerCase();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function InterfaceTextEditor({
  row,
  canEdit,
  onClose,
}: {
  row: InterfaceTextRow;
  canEdit: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { t } = useAdminI18n();
  const { addToast } = useToast();
  const [saving, setSaving] = React.useState(false);
  const [values, setValues] = React.useState<Record<AppLocale, string>>({
    en: row.edited.en ?? row.original.en,
    am: row.edited.am ?? row.original.am,
    om: row.edited.om ?? row.original.om,
  });

  const save = async (next: Record<AppLocale, string>) => {
    setSaving(true);
    try {
      const res = await saveInterfaceTextAction({ key: row.key, values: next });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        router.refresh();
        onClose();
      }
    } catch {
      addToast({ title: "The text could not be saved.", tone: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save(values);
      }}
      className="space-y-4 py-4"
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {LANGUAGES.map(({ code, label }) => (
          <FormField key={code} id={`text-${row.key}-${code}`} label={label}>
            {(props) => (
              <Textarea
                {...props}
                lang={code}
                rows={Math.min(
                  8,
                  Math.max(2, Math.ceil(values[code].length / 45))
                )}
                disabled={!canEdit || saving}
                value={values[code]}
                onChange={(e) =>
                  setValues({ ...values, [code]: e.target.value })
                }
              />
            )}
          </FormField>
        ))}
      </div>
      <div className="flex flex-wrap justify-end gap-3">
        <Button type="button" variant="ghost" onClick={onClose}>
          {t("common.cancel", "Cancel")}
        </Button>
        {canEdit && Object.keys(row.edited).length > 0 && (
          <Button
            type="button"
            variant="secondary"
            disabled={saving}
            onClick={() => void save({ en: "", am: "", om: "" })}
          >
            {t("langDash.restoreOriginal", "Restore Original")}
          </Button>
        )}
        {canEdit && (
          <Button type="submit" variant="primary" disabled={saving}>
            {saving
              ? t("common.saving", "Saving...")
              : t("langDash.saveText", "Save Text")}
          </Button>
        )}
      </div>
    </form>
  );
}

export function LanguagesDashboard({
  gaps,
  texts,
  canEdit,
}: {
  gaps: TranslationGapRow[];
  texts: InterfaceTextRow[];
  canEdit: boolean;
}) {
  const { locale, t } = useAdminI18n();
  const [localeFilter, setLocaleFilter] = React.useState<"ALL" | AppLocale>(
    "ALL"
  );
  const [query, setQuery] = React.useState("");
  const [section, setSection] = React.useState("ALL");
  const [limit, setLimit] = React.useState(PAGE_SIZE);
  const [openKey, setOpenKey] = React.useState<string | null>(null);

  const filteredGaps = gaps.filter(
    (g) => localeFilter === "ALL" || g.missingLocales.includes(localeFilter)
  );

  const sections = React.useMemo(
    () => [...new Set(texts.map((t) => sectionOf(t.key)))],
    [texts]
  );

  const matches = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return texts.filter((t) => {
      if (section === "EDITED") {
        if (Object.keys(t.edited).length === 0) return false;
      } else if (section !== "ALL" && sectionOf(t.key) !== section) {
        return false;
      }
      if (!q) return true;
      return [
        t.key,
        ...Object.values(t.original),
        ...Object.values(t.edited),
      ].some((v) => v.toLowerCase().includes(q));
    });
  }, [texts, query, section]);

  return (
    <div className="space-y-8">
      <section
        aria-labelledby="texts-heading"
        className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-2xl border p-6 dark:border-slate-700/80 dark:bg-slate-800"
      >
        <div>
          <h2
            id="texts-heading"
            className="text-dark-espresso text-xl font-medium dark:text-white"
          >
            {t("langDash.textsTitle", "Website Texts")}
          </h2>
          <p className="text-dark-espresso-muted mt-1 text-sm dark:text-slate-300">
            {t(
              "langDash.textsSubtitle",
              "Search for any menu item, button, heading or sentence on the website and change it in all three languages."
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="relative min-w-60 flex-1">
            <Search
              className="text-dark-espresso-muted pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              type="search"
              aria-label={t("langDash.textsTitle", "Search website texts")}
              placeholder={t(
                "langDash.searchPlaceholder",
                "Type part of the text you see on the website"
              )}
              className="pl-9"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(PAGE_SIZE);
              }}
            />
          </div>
          <Select
            aria-label="Website section"
            className="w-64"
            value={section}
            onChange={(e) => {
              setSection(e.target.value);
              setLimit(PAGE_SIZE);
            }}
          >
            <option value="ALL">
              {t("langDash.allSections", "All sections")}
            </option>
            <option value="EDITED">
              {t("langDash.onlyEdited", "Only texts you changed")}
            </option>
            {sections.map((s) => (
              <option key={s} value={s}>
                {t(`langDash.section.${s}`, SECTION_LABELS[s] ?? s)}
              </option>
            ))}
          </Select>
        </div>

        <p
          role="status"
          className="text-dark-espresso-muted text-xs dark:text-slate-400"
        >
          {matches.length} {t("langDash.textsFound", "texts found")}
        </p>

        <ul className="divide-warm-ivory-border border-warm-ivory-border divide-y border-y dark:divide-slate-700 dark:border-slate-700">
          {matches.slice(0, limit).map((row) => {
            const open = openKey === row.key;
            const edited = Object.keys(row.edited).length > 0;
            return (
              <li key={row.key}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenKey(open ? null : row.key)}
                  className="hover:bg-warm-ivory-muted/60 flex min-h-11 w-full cursor-pointer items-start justify-between gap-4 px-2 py-3 text-left dark:hover:bg-slate-700/60"
                >
                  <span className="min-w-0">
                    <span className="text-dark-espresso-muted block text-xs dark:text-slate-400">
                      {t(
                        `langDash.section.${sectionOf(row.key)}`,
                        SECTION_LABELS[sectionOf(row.key)] ?? sectionOf(row.key)
                      )}
                      {" · "}
                      {readableName(row.key)}
                    </span>
                    <span className="text-dark-espresso mt-0.5 line-clamp-2 block text-sm font-medium dark:text-white">
                      {row.edited[locale] ??
                        row.original[locale] ??
                        row.edited.en ??
                        row.original.en}
                    </span>
                  </span>
                  {edited && (
                    <Badge variant="gold">
                      {t("langDash.changed", "Changed")}
                    </Badge>
                  )}
                </button>
                {open && (
                  <div className="px-2">
                    <InterfaceTextEditor
                      row={row}
                      canEdit={canEdit}
                      onClose={() => setOpenKey(null)}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {matches.length > limit && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => setLimit(limit + PAGE_SIZE)}
          >
            {t("langDash.showMore", "Show More")}
          </Button>
        )}
      </section>

      <section
        aria-labelledby="gaps-heading"
        className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-2xl border p-6 dark:border-slate-700/80 dark:bg-slate-800"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2
              id="gaps-heading"
              className="text-dark-espresso text-xl font-medium dark:text-white"
            >
              {t("langDash.missingTitle", "Missing Translations")}
            </h2>
            <p className="text-dark-espresso-muted text-xs dark:text-slate-400">
              {t(
                "langDash.missingSubtitle",
                "Visitors see English for content that is not translated yet."
              )}
            </p>
          </div>
          <Select
            aria-label="Filter by missing language"
            value={localeFilter}
            onChange={(e) =>
              setLocaleFilter(e.target.value as "ALL" | AppLocale)
            }
            className="w-52"
          >
            <option value="ALL">
              {t("langDash.allLanguages", "All languages")}
            </option>
            <option value="en">
              {t("langDash.missingEn", "Missing English")}
            </option>
            <option value="am">
              {t("langDash.missingAm", "Missing አማርኛ")}
            </option>
            <option value="om">
              {t("langDash.missingOm", "Missing Afaan Oromoo")}
            </option>
          </Select>
        </div>

        {filteredGaps.length === 0 ? (
          <p className="text-dark-espresso-muted text-sm dark:text-slate-300">
            {t("langDash.allTranslated", "Everything is translated.")}
          </p>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left text-sm [&_th]:whitespace-nowrap">
              <thead>
                <tr className="border-warm-ivory-border text-dark-espresso-muted border-b text-xs uppercase dark:border-slate-700 dark:text-slate-400">
                  <th className="py-2 pr-4">{t("langDash.colType", "Type")}</th>
                  <th className="py-2 pr-4">{t("langDash.colItem", "Item")}</th>
                  <th className="py-2 pr-4">
                    {t("langDash.colMissing", "Missing")}
                  </th>
                  <th className="py-2 text-right">
                    {t("langDash.colAction", "Action")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-warm-ivory-muted divide-y dark:divide-slate-700">
                {filteredGaps.map((row) => (
                  <tr key={`${row.entity}-${row.id}`}>
                    <td className="text-dark-espresso-muted py-2.5 pr-4 text-xs font-medium dark:text-slate-400">
                      {row.entity}
                    </td>
                    <td className="text-dark-espresso py-2.5 pr-4 dark:text-white">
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
                      <RowActionMenu
                        label={`Actions for ${row.label}`}
                        items={[
                          {
                            label: t("langDash.translate", "Translate"),
                            icon: "edit",
                            href: row.editHref,
                            tone: "warning",
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
