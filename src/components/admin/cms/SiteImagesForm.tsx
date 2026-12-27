"use client";

import * as React from "react";
import { ImageIcon, RotateCcw, Upload } from "lucide-react";
import { saveSiteSettingAction } from "@/modules/content/actions";
import {
  DEFAULT_SITE_IMAGES,
  SITE_IMAGE_FIELDS,
  type SiteImagesConfig,
} from "@/modules/content/site-images-config";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { SephImage } from "@/components/ui/SephImage";
import { useToast } from "@/components/admin/ToastContext";
import {
  MediaPickerModal,
  type MediaPickerItem,
} from "@/components/admin/cms/MediaPickerModal";

export interface SiteImagesFormProps {
  initial: SiteImagesConfig;
  mediaItems: MediaPickerItem[];
}

export function SiteImagesForm({ initial, mediaItems }: SiteImagesFormProps) {
  const { addToast } = useToast();
  const [values, setValues] = React.useState<SiteImagesConfig>(initial);
  const [activeSlot, setActiveSlot] = React.useState<
    keyof SiteImagesConfig | null
  >(null);
  const [saving, setSaving] = React.useState(false);
  const [uploadingSlot, setUploadingSlot] = React.useState<
    keyof SiteImagesConfig | null
  >(null);

  const handleUploadForSlot = async (
    slot: keyof SiteImagesConfig,
    file: File
  ) => {
    setUploadingSlot(slot);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        asset?: { url: string };
        error?: string;
      };
      if (!res.ok || !json.asset?.url) {
        addToast({
          title: json.error || "Upload failed.",
          tone: "error",
        });
        return;
      }
      setValues((prev) => ({ ...prev, [slot]: json.asset!.url }));
      addToast({
        title: "Photo uploaded. Click Save All Images to publish.",
        tone: "success",
      });
    } catch {
      addToast({ title: "Network error uploading photo.", tone: "error" });
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveSiteSettingAction(
        "settings",
        "site_images",
        values as unknown as Record<string, unknown>
      );
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-700/80 dark:bg-slate-800"
    >
      <div>
        <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
          Page &amp; Hero Images
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Choose photos from the Media Gallery or paste a URL to dynamically
          update public page heroes and showcase cards.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {SITE_IMAGE_FIELDS.map((field) => {
          const currentUrl =
            values[field.key] || DEFAULT_SITE_IMAGES[field.key];
          return (
            <div
              key={field.key}
              className="border-warm-ivory-border bg-warm-ivory flex flex-col gap-3 rounded-lg border p-4"
            >
              <div className="bg-warm-ivory-muted relative aspect-[16/10] w-full overflow-hidden rounded-md">
                <SephImage
                  src={currentUrl}
                  alt={field.label}
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 768px) 100vw, 400px"
                />
              </div>

              <FormField
                id={`site-img-${field.key}`}
                label={field.label}
                hint={field.hint}
              >
                {(props) => (
                  <Input
                    {...props}
                    value={values[field.key]}
                    onChange={(e) =>
                      setValues((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }))
                    }
                    placeholder={DEFAULT_SITE_IMAGES[field.key]}
                  />
                )}
              </FormField>

              <div className="flex flex-wrap gap-2">
                <label className="bg-royal-wine hover:bg-royal-wine-hover inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-white transition-colors">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {uploadingSlot === field.key
                      ? "Uploading..."
                      : "Upload Photo"}
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.avif"
                    disabled={uploadingSlot === field.key}
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadForSlot(field.key, f);
                      e.target.value = "";
                    }}
                  />
                </label>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setActiveSlot(field.key)}
                  className="gap-1.5 text-xs"
                >
                  <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Choose from Gallery</span>
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    setValues((prev) => ({
                      ...prev,
                      [field.key]: DEFAULT_SITE_IMAGES[field.key],
                    }))
                  }
                  className="gap-1.5 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Default</span>
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="pt-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Page Images"}
        </Button>
      </div>

      <MediaPickerModal
        open={activeSlot !== null}
        onClose={() => setActiveSlot(null)}
        items={mediaItems}
        onSelect={(item) => {
          if (activeSlot) {
            setValues((prev) => ({ ...prev, [activeSlot]: item.url }));
            setActiveSlot(null);
          }
        }}
      />
    </form>
  );
}
