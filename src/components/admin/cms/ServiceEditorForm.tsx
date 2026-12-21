"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import type { AppLocale } from "@/modules/i18n/routing";
import { saveServiceAction } from "@/modules/services/actions";
import { slugify } from "@/modules/content/sanitize";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/admin/ToastContext";
import { LocaleTabs } from "./LocaleTabs";
import { RichTextEditor } from "./RichTextEditor";
import { MediaPickerModal, type MediaPickerItem } from "./MediaPickerModal";

export interface ServiceFormValues {
  id?: string;
  categoryId: string;
  slug: string;
  order: number;
  isFeatured: boolean;
  heroImage: string;
  photos: string[];
  status: "DRAFT" | "PUBLISHED";
  translations: Record<
    AppLocale,
    {
      title: string;
      summary: string;
      descriptionHtml: string;
      inclusionsText: string;
      processStepsText: string;
      faqsText: string;
      inquiryLabel: string;
    }
  >;
}

function parseLines(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function parsePairs(text: string): Array<{ first: string; second: string }> {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const [first = "", ...rest] = line.split("|");
      return { first: first.trim(), second: rest.join("|").trim() };
    });
}

export function ServiceEditorForm({
  initial,
  categories,
  mediaItems,
}: {
  initial: ServiceFormValues;
  categories: Array<{ id: string; title: string }>;
  mediaItems: MediaPickerItem[];
}) {
  const router = useRouter();
  const { addToast } = useToast();
  const [locale, setLocale] = React.useState<AppLocale>("en");
  const [saving, setSaving] = React.useState(false);
  const [pickerOpen, setPickerOpen] = React.useState(false);

  const form = useForm<ServiceFormValues>({ defaultValues: initial });
  const values = form.watch();

  const completeness: Record<AppLocale, boolean> = {
    en: Boolean(values.translations.en.title.trim()),
    am: Boolean(values.translations.am.title.trim()),
    om: Boolean(values.translations.om.title.trim()),
  };

  const onSubmit = form.handleSubmit(async (data) => {
    setSaving(true);
    try {
      const mapLocale = (loc: AppLocale) => {
        const t = data.translations[loc];
        return {
          title: t.title,
          summary: t.summary,
          descriptionHtml: t.descriptionHtml,
          inclusions: parseLines(t.inclusionsText),
          processSteps: parsePairs(t.processStepsText).map((p) => ({
            title: p.first,
            description: p.second,
          })),
          faqs: parsePairs(t.faqsText).map((p) => ({
            question: p.first,
            answer: p.second,
          })),
          inquiryLabel: t.inquiryLabel,
        };
      };

      const res = await saveServiceAction({
        id: data.id,
        categoryId: data.categoryId,
        slug: data.slug,
        order: data.order,
        isFeatured: data.isFeatured,
        heroImage: data.heroImage,
        photos: data.photos,
        status: data.status,
        translations: {
          en: mapLocale("en"),
          am: mapLocale("am"),
          om: mapLocale("om"),
        },
      });

      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        router.push("/admin/services");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="border-warm-ivory-border bg-warm-ivory-soft grid grid-cols-1 gap-4 rounded-sm border p-6 md:grid-cols-3">
        <FormField id="svc-cat" label="Category" required>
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

        <FormField id="svc-slug" label="URL Slug" required>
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

        <FormField id="svc-status" label="Status">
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
          id="svc-hero"
          label="Hero Image URL"
          className="md:col-span-2"
        >
          {(props) => (
            <div className="flex gap-2">
              <Input
                {...props}
                value={values.heroImage}
                onChange={(e) => form.setValue("heroImage", e.target.value)}
              />
              <Button variant="secondary" onClick={() => setPickerOpen(true)}>
                Pick
              </Button>
            </div>
          )}
        </FormField>

        <FormField id="svc-order" label="Display Order">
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
            label="Featured service on homepage"
            checked={values.isFeatured}
            onChange={(e) => form.setValue("isFeatured", e.target.checked)}
          />
        </div>
      </div>

      <LocaleTabs
        activeLocale={locale}
        onChange={setLocale}
        completeness={completeness}
      />

      <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-5 rounded-sm border p-6">
        <FormField
          id={`svc-title-${locale}`}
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

        <FormField
          id={`svc-summary-${locale}`}
          label={`Introduction / Summary (${locale.toUpperCase()})`}
        >
          {(props) => (
            <Textarea
              {...props}
              lang={locale}
              rows={2}
              value={values.translations[locale].summary}
              onChange={(e) =>
                form.setValue(`translations.${locale}.summary`, e.target.value)
              }
            />
          )}
        </FormField>

        <div>
          <p className="text-dark-espresso mb-1.5 text-sm font-medium">
            Detailed Description ({locale.toUpperCase()})
          </p>
          <RichTextEditor
            lang={locale}
            value={values.translations[locale].descriptionHtml}
            onChange={(html) =>
              form.setValue(`translations.${locale}.descriptionHtml`, html)
            }
            mediaItems={mediaItems}
          />
        </div>

        <FormField
          id={`svc-inclusions-${locale}`}
          label={`Inclusions List (${locale.toUpperCase()})`}
          hint="One inclusion per line."
        >
          {(props) => (
            <Textarea
              {...props}
              lang={locale}
              rows={4}
              value={values.translations[locale].inclusionsText}
              onChange={(e) =>
                form.setValue(
                  `translations.${locale}.inclusionsText`,
                  e.target.value
                )
              }
            />
          )}
        </FormField>

        <FormField
          id={`svc-steps-${locale}`}
          label={`Planning Process Steps (${locale.toUpperCase()})`}
          hint="One step per line formatted as: Step Title | Step description"
        >
          {(props) => (
            <Textarea
              {...props}
              lang={locale}
              rows={3}
              value={values.translations[locale].processStepsText}
              onChange={(e) =>
                form.setValue(
                  `translations.${locale}.processStepsText`,
                  e.target.value
                )
              }
            />
          )}
        </FormField>

        <FormField
          id={`svc-faqs-${locale}`}
          label={`FAQs (${locale.toUpperCase()})`}
          hint="One FAQ per line formatted as: Question | Answer"
        >
          {(props) => (
            <Textarea
              {...props}
              lang={locale}
              rows={3}
              value={values.translations[locale].faqsText}
              onChange={(e) =>
                form.setValue(`translations.${locale}.faqsText`, e.target.value)
              }
            />
          )}
        </FormField>

        <FormField
          id={`svc-cta-${locale}`}
          label={`Inquiry Button Label (${locale.toUpperCase()})`}
        >
          {(props) => (
            <Input
              {...props}
              lang={locale}
              placeholder="Request a Consultation"
              value={values.translations[locale].inquiryLabel}
              onChange={(e) =>
                form.setValue(
                  `translations.${locale}.inquiryLabel`,
                  e.target.value
                )
              }
            />
          )}
        </FormField>
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={() => router.push("/admin/services")}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "Saving..." : "Save Service"}
        </Button>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        items={mediaItems}
        onSelect={(item) => form.setValue("heroImage", item.url)}
      />
    </form>
  );
}
