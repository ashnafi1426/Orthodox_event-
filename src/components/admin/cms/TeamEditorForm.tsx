"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import type { AppLocale } from "@/modules/i18n/routing";
import { saveTeamMemberAction } from "@/modules/content/team-actions";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/admin/ToastContext";
import { LocaleTabs } from "./LocaleTabs";
import { MediaPickerModal, type MediaPickerItem } from "./MediaPickerModal";

export interface TeamMemberFormValues {
  id?: string;
  photo: string;
  order: number;
  visible: boolean;
  translations: Record<AppLocale, { name: string; role: string; bio: string }>;
}

export function TeamEditorForm({
  initial,
  mediaItems,
}: {
  initial: TeamMemberFormValues;
  mediaItems: MediaPickerItem[];
}) {
  const router = useRouter();
  const { addToast } = useToast();
  const [locale, setLocale] = React.useState<AppLocale>("en");
  const [saving, setSaving] = React.useState(false);
  const [pickerOpen, setPickerOpen] = React.useState(false);

  const form = useForm<TeamMemberFormValues>({ defaultValues: initial });
  const values = form.watch();

  const completeness: Record<AppLocale, boolean> = {
    en: Boolean(
      values.translations.en.name.trim() && values.translations.en.role.trim()
    ),
    am: Boolean(
      values.translations.am.name.trim() && values.translations.am.role.trim()
    ),
    om: Boolean(
      values.translations.om.name.trim() && values.translations.om.role.trim()
    ),
  };

  const onSubmit = form.handleSubmit(async (data) => {
    setSaving(true);
    try {
      const res = await saveTeamMemberAction(data);
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        router.push("/admin/team");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="border-warm-ivory-border bg-warm-ivory-soft grid grid-cols-1 gap-4 rounded-sm border p-6 md:grid-cols-3">
        <FormField id="team-photo" label="Photo URL" className="md:col-span-2">
          {(props) => (
            <div className="flex gap-2">
              <Input
                {...props}
                value={values.photo}
                onChange={(e) => form.setValue("photo", e.target.value)}
              />
              <Button variant="secondary" onClick={() => setPickerOpen(true)}>
                Pick
              </Button>
            </div>
          )}
        </FormField>

        <FormField id="team-order" label="Display Order">
          {(props) => (
            <Input
              {...props}
              type="number"
              value={values.order}
              onChange={(e) => form.setValue("order", Number(e.target.value))}
            />
          )}
        </FormField>

        <div className="md:col-span-3">
          <Checkbox
            label="Visible on public About Us page"
            checked={values.visible}
            onChange={(e) => form.setValue("visible", e.target.checked)}
          />
        </div>
      </div>

      <LocaleTabs
        activeLocale={locale}
        onChange={setLocale}
        completeness={completeness}
      />

      <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
        <FormField
          id={`team-name-${locale}`}
          label={`Name (${locale.toUpperCase()})`}
          required={locale === "en"}
        >
          {(props) => (
            <Input
              {...props}
              lang={locale}
              value={values.translations[locale].name}
              onChange={(e) =>
                form.setValue(`translations.${locale}.name`, e.target.value)
              }
            />
          )}
        </FormField>

        <FormField
          id={`team-role-${locale}`}
          label={`Role (${locale.toUpperCase()})`}
          required={locale === "en"}
        >
          {(props) => (
            <Input
              {...props}
              lang={locale}
              value={values.translations[locale].role}
              onChange={(e) =>
                form.setValue(`translations.${locale}.role`, e.target.value)
              }
            />
          )}
        </FormField>

        <FormField
          id={`team-bio-${locale}`}
          label={`Bio (${locale.toUpperCase()})`}
        >
          {(props) => (
            <Textarea
              {...props}
              lang={locale}
              rows={3}
              value={values.translations[locale].bio}
              onChange={(e) =>
                form.setValue(`translations.${locale}.bio`, e.target.value)
              }
            />
          )}
        </FormField>
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={() => router.push("/admin/team")}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "Saving..." : "Save Team Member"}
        </Button>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        items={mediaItems}
        onSelect={(item) => form.setValue("photo", item.url)}
      />
    </form>
  );
}
