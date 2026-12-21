"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import type { AppLocale } from "@/modules/i18n/routing";
import { savePageAction } from "@/modules/content/actions";
import { slugify } from "@/modules/content/sanitize";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/admin/ToastContext";
import { LocaleTabs } from "./LocaleTabs";
import { RichTextEditor } from "./RichTextEditor";
import { MediaPickerModal, type MediaPickerItem } from "./MediaPickerModal";

export interface PageFormValues {
  id?: string;
  key: string;
  slug: string;
  status: "DRAFT" | "PUBLISHED";
  heroImage: string;
  translations: Record<
    AppLocale,
    {
      title: string;
      bodyHtml: string;
      seoTitle: string;
      seoDescription: string;
      ogImage: string;
    }
  >;
}

export function PageEditorForm({
  initial,
  mediaItems,
}: {
  initial: PageFormValues;
  mediaItems: MediaPickerItem[];
}) {
  const router = useRouter();
  const { addToast } = useToast();
  const [locale, setLocale] = React.useState<AppLocale>("en");
  const [saving, setSaving] = React.useState(false);
  const [pickerTarget, setPickerTarget] = React.useState<
    null | "heroImage" | "ogImage"
  >(null);

  const form = useForm<PageFormValues>({ defaultValues: initial });
  const values = form.watch();

  const completeness: Record<AppLocale, boolean> = {
    en: Boolean(values.translations.en.title.trim()),
    am: Boolean(values.translations.am.title.trim()),
    om: Boolean(values.translations.om.title.trim()),
  };

  const onSubmit = form.handleSubmit(async (data) => {
    setSaving(true);
    try {
      const res = await savePageAction({
        ...data,
        sections: { heroImage: data.heroImage || null },
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        router.push("/admin/pages");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="border-warm-ivory-border bg-warm-ivory-soft grid grid-cols-1 gap-4 rounded-sm border p-6 md:grid-cols-3">
        <FormField id="page-key" label="Page Key" required>
          {(props) => (
            <Input
              {...props}
              value={values.key}
              onChange={(e) => form.setValue("key", e.target.value)}
            />
          )}
        </FormField>

        <FormField id="page-slug" label="URL Slug" required>
          {(props) => (
            <div className="flex gap-2">
              <Input
                {...props}
                value={values.slug}
                onChange={(e) => form.setValue("slug", e.target.value)}
              />
              <Button
                variant="ghost"
                onClick={() =>
                  form.setValue("slug", slugify(values.translations.en.title))
                }
              >
                Auto
              </Button>
            </div>
          )}
        </FormField>

        <FormField id="page-status" label="Status">
          {(props) => (
            <Select
              {...props}
              value={values.status}
              onChange={(e) =>
                form.setValue("status", e.target.value as "DRAFT" | "PUBLISHED")
              }
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
            </Select>
          )}
        </FormField>

        <FormField
          id="page-hero-image"
          label="Hero Image (Media Library)"
          className="md:col-span-3"
        >
          {(props) => (
            <div className="flex flex-wrap gap-2">
              <Input
                {...props}
                value={values.heroImage}
                placeholder="Select from Media Library or enter URL"
                onChange={(e) => form.setValue("heroImage", e.target.value)}
                className="flex-1"
              />
              <Button
                type="button"
                variant="secondary"
                onClick={() => setPickerTarget("heroImage")}
              >
                Choose Hero Image
              </Button>
            </div>
          )}
        </FormField>
      </div>

      <LocaleTabs
        activeLocale={locale}
        onChange={setLocale}
        completeness={completeness}
      />

      <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-5 rounded-sm border p-6">
        <FormField
          id={`page-title-${locale}`}
          label={`Title (${locale.toUpperCase()})`}
          required={locale === "en"}
        >
          {(props) => (
            <Input
              {...props}
              lang={locale}
              value={values.translations[locale].title}
              onChange={(e) =>
                form.setValue(`translations.${locale}.title`, e.target.value)
              }
            />
          )}
        </FormField>

        <div>
          <p className="text-dark-espresso mb-1.5 text-sm font-medium">
            Section Content ({locale.toUpperCase()})
          </p>
          <RichTextEditor
            lang={locale}
            value={values.translations[locale].bodyHtml}
            onChange={(html) =>
              form.setValue(`translations.${locale}.bodyHtml`, html)
            }
            mediaItems={mediaItems}
          />
        </div>

        <div className="border-warm-ivory-border grid grid-cols-1 gap-4 border-t pt-5 md:grid-cols-2">
          <FormField
            id={`page-seo-title-${locale}`}
            label={`SEO Title (${locale.toUpperCase()})`}
          >
            {(props) => (
              <Input
                {...props}
                lang={locale}
                value={values.translations[locale].seoTitle}
                onChange={(e) =>
                  form.setValue(
                    `translations.${locale}.seoTitle`,
                    e.target.value
                  )
                }
              />
            )}
          </FormField>

          <FormField
            id={`page-og-image-${locale}`}
            label={`OG Image URL (${locale.toUpperCase()})`}
          >
            {(props) => (
              <div className="flex gap-2">
                <Input
                  {...props}
                  value={values.translations[locale].ogImage}
                  onChange={(e) =>
                    form.setValue(
                      `translations.${locale}.ogImage`,
                      e.target.value
                    )
                  }
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setPickerTarget("ogImage")}
                >
                  Pick
                </Button>
              </div>
            )}
          </FormField>

          <FormField
            id={`page-seo-desc-${locale}`}
            label={`SEO Description (${locale.toUpperCase()})`}
            className="md:col-span-2"
          >
            {(props) => (
              <Textarea
                {...props}
                lang={locale}
                rows={2}
                value={values.translations[locale].seoDescription}
                onChange={(e) =>
                  form.setValue(
                    `translations.${locale}.seoDescription`,
                    e.target.value
                  )
                }
              />
            )}
          </FormField>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={() => router.push("/admin/pages")}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "Saving..." : "Save Page"}
        </Button>
      </div>
      <MediaPickerModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        items={mediaItems}
        onSelect={(item) => {
          if (pickerTarget === "heroImage") {
            form.setValue("heroImage", item.url);
          } else if (pickerTarget === "ogImage") {
            form.setValue(`translations.${locale}.ogImage`, item.url);
          }
        }}
      />
    </form>
  );
}
