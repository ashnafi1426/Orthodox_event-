"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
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
  onCancel,
  onSuccess,
}: {
  initial: TeamMemberFormValues;
  mediaItems: MediaPickerItem[];
  onCancel?: () => void;
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const { addToast } = useToast();
  const [locale, setLocale] = React.useState<AppLocale>("en");
  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const handleDeviceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "sephelia/team");
      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        asset?: { url: string };
        media?: { url: string };
        error?: string;
      };
      const uploadedUrl = json.asset?.url ?? json.media?.url;
      if (!res.ok || !uploadedUrl) {
        addToast({
          title: json.error ?? "Photo upload failed.",
          tone: "error",
        });
        return;
      }
      form.setValue("photo", uploadedUrl);
      addToast({ title: "Photo uploaded.", tone: "success" });
    } catch {
      addToast({ title: "Photo upload failed.", tone: "error" });
    } finally {
      setUploading(false);
    }
  };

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
        if (onSuccess) {
          onSuccess();
        } else {
          router.push("/admin/team");
          router.refresh();
        }
      }
    } finally {
      setSaving(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="border-warm-ivory-border bg-warm-ivory-soft grid grid-cols-1 gap-4 rounded-sm border p-6 md:grid-cols-3">
        <FormField id="team-photo" label="Photo" className="md:col-span-2">
          {(props) => (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <Input
                  {...props}
                  placeholder="Upload from device or paste photo URL..."
                  value={values.photo}
                  onChange={(e) => form.setValue("photo", e.target.value)}
                  className="min-w-[180px] flex-1"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleDeviceUpload}
                />
                <Button
                  type="button"
                  variant="primary"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  {uploading ? "Uploading..." : "Upload"}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setPickerOpen(true)}
                >
                  Gallery
                </Button>
              </div>
              {values.photo && (
                <div className="flex items-center gap-2.5 pt-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={values.photo}
                    alt="Team member preview"
                    className="border-warm-ivory-border h-12 w-12 rounded-lg border object-cover"
                  />
                  <span className="text-dark-espresso-muted truncate text-xs">
                    {values.photo}
                  </span>
                </div>
              )}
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
        <Button
          variant="ghost"
          onClick={() => (onCancel ? onCancel() : router.push("/admin/team"))}
        >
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
