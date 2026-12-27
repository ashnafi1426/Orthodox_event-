"use client";

import * as React from "react";
import Link from "next/link";
import { Globe } from "lucide-react";
import { saveSiteSettingAction } from "@/modules/content/actions";
import { Button, buttonClasses } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/admin/ToastContext";

export function LanguageSettingsCard({
  initialDefaultLocale,
}: {
  initialDefaultLocale: string;
}) {
  const { addToast } = useToast();
  const [defaultLocale, setDefaultLocale] = React.useState(
    initialDefaultLocale || "en"
  );
  const [saving, setSaving] = React.useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveSiteSettingAction("settings", "language_settings", {
        defaultLocale,
      });
      addToast({
        title: res.ok ? "Language settings saved." : res.message,
        tone: res.ok ? "success" : "error",
      });
    } catch {
      addToast({ title: "Language settings were not saved.", tone: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-700/80 dark:bg-slate-800"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Language &amp; Localization Settings
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Choose the language a new visitor sees first. Visitors whose browser
            asks for English, Amharic or Afaan Oromoo get their own language.
          </p>
        </div>
        <span className="bg-royal-wine/10 text-royal-wine flex h-9 w-9 shrink-0 items-center justify-center rounded-xl dark:bg-rose-950/60 dark:text-rose-300">
          <Globe className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>

      <div className="max-w-xs">
        <FormField id="setting-default-locale" label="Default Site Language">
          {(props) => (
            <Select
              {...props}
              value={defaultLocale}
              onChange={(e) => setDefaultLocale(e.target.value)}
            >
              <option value="en">English (/en)</option>
              <option value="am">አማርኛ — Amharic (/am)</option>
              <option value="om">Afaan Oromoo (/om)</option>
            </Select>
          )}
        </FormField>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "Saving..." : "Save Language Settings"}
        </Button>
        <Link
          href="/admin/languages"
          className={buttonClasses({ variant: "secondary" })}
        >
          Edit Website Texts
        </Link>
      </div>
    </form>
  );
}
