"use client";

import * as React from "react";
import { ImageIcon, RotateCcw } from "lucide-react";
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
      className="border-warm-ivory-border bg-warm-ivory-soft space-y-6 rounded-sm border p-6"
    >
      <div>
        <h2 className="text-dark-espresso text-xl font-medium">
          Page &amp; Hero Images
        </h2>
        <p className="text-dark-espresso-muted mt-1 text-sm">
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
