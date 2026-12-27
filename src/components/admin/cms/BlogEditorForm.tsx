"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import type { AppLocale } from "@/modules/i18n/routing";
import { saveBlogPostAction } from "@/modules/content/actions";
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

export interface BlogFormValues {
  id?: string;
  categoryId: string;
  slug: string;
  coverImage: string;
  status: "DRAFT" | "PUBLISHED";
  kind: "ARTICLE" | "GUIDE" | "CHECKLIST" | "FAQ";
  translations: Record<
    AppLocale,
    {
      title: string;
      excerpt: string;
      bodyHtml: string;
      seoTitle: string;
      seoDescription: string;
    }
  >;
}

export function BlogEditorForm({
  initial,
  categories,
  mediaItems,
}: {
  initial: BlogFormValues;
  categories: Array<{ id: string; title: string }>;
  mediaItems: MediaPickerItem[];
}) {
  const router = useRouter();
  const { addToast } = useToast();
  const [locale, setLocale] = React.useState<AppLocale>("en");
  const [saving, setSaving] = React.useState(false);
  // A new item gets its web address from the English title.
  const [autoSlug, setAutoSlug] = React.useState(!initial.slug);
  const [pickerOpen, setPickerOpen] = React.useState(false);

  const form = useForm<BlogFormValues>({ defaultValues: initial });
  const values = form.watch();

  const completeness: Record<AppLocale, boolean> = {
    en: Boolean(values.translations.en.title.trim()),
    am: Boolean(values.translations.am.title.trim()),
    om: Boolean(values.translations.om.title.trim()),
  };

  const onSubmit = form.handleSubmit(async (data) => {
    setSaving(true);
    try {
      const res = await saveBlogPostAction(data);
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        router.push("/admin/blog");
        router.refresh();
      }
    } catch {
      addToast({
        title:
          "The resource was not saved. Check your connection and try again.",
        tone: "error",
      });
    } finally {
      setSaving(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="border-warm-ivory-border bg-warm-ivory-soft grid grid-cols-1 gap-4 rounded-sm border p-6 md:grid-cols-2 lg:grid-cols-4">
        <FormField id="blog-cat" label="Category" required>
          {(props) => (
            <Select
              {...props}
              value={values.categoryId}
              onChange={(e) => form.setValue("categoryId", e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          )}
        </FormField>

        <FormField id="blog-kind" label="Kind">
          {(props) => (
            <Select
              {...props}
              value={values.kind}
              onChange={(e) =>
                form.setValue(
                  "kind",
                  e.target.value as "ARTICLE" | "GUIDE" | "CHECKLIST" | "FAQ"
                )
              }
            >
              <option value="ARTICLE">Article</option>
              <option value="GUIDE">Guide</option>
              <option value="CHECKLIST">Checklist</option>
              <option value="FAQ">FAQ</option>
            </Select>
          )}
        </FormField>

        <FormField id="blog-slug" label="URL Slug" required>
          {(props) => (
            <div className="flex gap-2">
              <Input
                {...props}
                value={values.slug}
                onChange={(e) => {
                  setAutoSlug(false);
                  form.setValue("slug", e.target.value);
                }}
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

        <FormField id="blog-status" label="Status">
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
          id="blog-cover"
          label="Cover Image URL"
          className="md:col-span-2 lg:col-span-4"
        >
          {(props) => (
            <div className="flex gap-2">
              <Input
                {...props}
                value={values.coverImage}
                onChange={(e) => form.setValue("coverImage", e.target.value)}
              />
              <Button variant="secondary" onClick={() => setPickerOpen(true)}>
                Pick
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
          id={`blog-title-${locale}`}
          label={`Title (${locale.toUpperCase()})`}
          required={locale === "en"}
        >
          {(props) => (
            <Input
              {...props}
              lang={locale}
              value={values.translations[locale].title}
              onChange={(e) => {
                form.setValue(`translations.${locale}.title`, e.target.value);
                if (locale === "en" && autoSlug) {
                  form.setValue("slug", slugify(e.target.value));
                }
              }}
            />
          )}
        </FormField>

        <FormField
          id={`blog-excerpt-${locale}`}
          label={`Excerpt (${locale.toUpperCase()})`}
        >
          {(props) => (
            <Textarea
              {...props}
              lang={locale}
              rows={2}
              value={values.translations[locale].excerpt}
              onChange={(e) =>
                form.setValue(`translations.${locale}.excerpt`, e.target.value)
              }
            />
          )}
        </FormField>

        <div>
          <p className="text-dark-espresso mb-1.5 text-sm font-medium">
            Body ({locale.toUpperCase()})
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
            id={`blog-seo-title-${locale}`}
            label={`SEO Title (${locale.toUpperCase()})`}
            hint={`Best length: up to 60 characters. Now: ${values.translations[locale].seoTitle.length}`}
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
            id={`blog-seo-desc-${locale}`}
            label={`SEO Description (${locale.toUpperCase()})`}
            hint={`Best length: up to 160 characters. Now: ${values.translations[locale].seoDescription.length}`}
          >
            {(props) => (
              <Input
                {...props}
                lang={locale}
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
        <Button variant="ghost" onClick={() => router.push("/admin/blog")}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "Saving..." : "Save Resource"}
        </Button>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        items={mediaItems}
        onSelect={(item) => form.setValue("coverImage", item.url)}
      />
    </form>
  );
}
