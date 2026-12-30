"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Clock } from "lucide-react";
import { useForm } from "react-hook-form";
import type { PortfolioCategory } from "@/generated/prisma/client";
import type { AppLocale } from "@/modules/i18n/routing";
import { savePortfolioProjectAction } from "@/modules/portfolio/actions";
import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_CATEGORY_LABELS,
} from "@/modules/portfolio/categories";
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
import type { MediaPickerItem } from "./MediaPickerModal";
import { ProjectGalleryEditor } from "./ProjectGalleryEditor";

export interface PortfolioFormValues {
  id?: string;
  slug: string;
  category: PortfolioCategory;
  eventDate: string;
  location: string;
  status: "DRAFT" | "PUBLISHED";
  isFeatured: boolean;
  clientPermissionGranted: boolean;
  permissionNote: string;
  mediaIds: string[];
  translations: Record<
    AppLocale,
    {
      title: string;
      descriptionHtml: string;
      concept: string;
      servicesProvidedText: string;
    }
  >;
}

export function PortfolioEditorForm({
  initial,
  mediaItems,
  can,
}: {
  initial: PortfolioFormValues;
  mediaItems: MediaPickerItem[];
  can: {
    save: boolean;
    publish: boolean;
    approveClient: boolean;
    upload: boolean;
    approveMedia: boolean;
  };
}) {
  const router = useRouter();
  const { addToast } = useToast();
  const [locale, setLocale] = React.useState<AppLocale>("en");
  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [items, setItems] = React.useState(mediaItems);
  // A new project gets its web address from the English title.
  const [autoSlug, setAutoSlug] = React.useState(!initial.slug);

  const form = useForm<PortfolioFormValues>({ defaultValues: initial });
  const values = form.watch();

  const completeness: Record<AppLocale, boolean> = {
    en: Boolean(values.translations.en.title.trim()),
    am: Boolean(values.translations.am.title.trim()),
    om: Boolean(values.translations.om.title.trim()),
  };

  const linkedItems = items.filter((item) => values.mediaIds.includes(item.id));
  const waitingMedia = linkedItems.filter(
    (item) => !item.clientApproved
  ).length;
  const missingAltCount = linkedItems.filter(
    (item) => item.type !== "VIDEO" && !item.altText?.en?.trim()
  ).length;
  const english = values.translations.en;
  const missing = [
    !values.eventDate && "event date",
    !values.location.trim() && "location",
    !english.descriptionHtml.replace(/<[^>]*>/g, "").trim() && "description",
    !english.servicesProvidedText.trim() && "services",
    values.mediaIds.length === 0 && "photos or videos",
    missingAltCount > 0 && `alt text (${missingAltCount} image)`,
    !completeness.am && "Amharic translation",
    !completeness.om && "Afaan Oromoo translation",
  ].filter(Boolean);
  const publishBlocked = !can.publish
    ? "Your role cannot publish projects."
    : !values.clientPermissionGranted
      ? "Publish is disabled until written client permission is granted."
      : waitingMedia > 0
        ? `Publish is disabled: ${waitingMedia} photo(s) or video(s) still need client permission.`
        : null;
  const busy = saving || uploading;

  const save = async (
    data: PortfolioFormValues,
    status: PortfolioFormValues["status"]
  ) => {
    setSaving(true);
    try {
      const mapLocale = (loc: AppLocale) => {
        const t = data.translations[loc];
        return {
          title: t.title,
          descriptionHtml: t.descriptionHtml,
          concept: t.concept,
          servicesProvided: t.servicesProvidedText
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean),
        };
      };

      const res = await savePortfolioProjectAction({
        id: data.id,
        slug: data.slug,
        category: data.category,
        eventDate: data.eventDate,
        location: data.location,
        status,
        isFeatured: data.isFeatured,
        clientPermissionGranted: data.clientPermissionGranted,
        permissionNote: data.permissionNote,
        mediaIds: data.mediaIds,
        translations: {
          en: mapLocale("en"),
          am: mapLocale("am"),
          om: mapLocale("om"),
        },
      });

      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        router.push("/admin/portfolio");
        router.refresh();
      }
    } catch {
      addToast({
        title:
          "The project was not saved. Check your connection and try again.",
        tone: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const onSubmit = form.handleSubmit((data) => save(data, data.status));
  const onPublish = form.handleSubmit((data) => save(data, "PUBLISHED"));

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="border-warm-ivory-border bg-warm-ivory-soft grid grid-cols-1 gap-4 rounded-sm border p-6 md:grid-cols-3">
        <FormField id="proj-category" label="Category" required>
          {(props) => (
            <Select
              {...props}
              value={values.category}
              onChange={(e) =>
                form.setValue("category", e.target.value as PortfolioCategory)
              }
            >
              {PORTFOLIO_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {PORTFOLIO_CATEGORY_LABELS[category]}
                </option>
              ))}
            </Select>
          )}
        </FormField>

        <FormField id="proj-slug" label="URL Slug" required>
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

        <FormField
          id="proj-status"
          label="Status"
          hint={publishBlocked ?? undefined}
        >
          {(props) => (
            <Select
              {...props}
              value={values.status}
              onChange={(e) =>
                form.setValue(
                  "status",
                  e.target.value as "DRAFT" | "PUBLISHED",
                  { shouldDirty: true, shouldValidate: true }
                )
              }
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
            </Select>
          )}
        </FormField>

        <FormField id="proj-date" label="Event Date">
          {(props) => (
            <Input
              {...props}
              type="date"
              value={values.eventDate}
              onChange={(e) => form.setValue("eventDate", e.target.value)}
            />
          )}
        </FormField>

        <FormField
          id="proj-location"
          label="Location"
          className="md:col-span-2"
        >
          {(props) => (
            <Input
              {...props}
              value={values.location}
              onChange={(e) => form.setValue("location", e.target.value)}
            />
          )}
        </FormField>

        <div className="border-espresso/15 space-y-3 border-t pt-4 md:col-span-3">
          <div className="flex flex-wrap items-center gap-6">
            <Checkbox
              label="Client permission granted to publish photos & details"
              checked={values.clientPermissionGranted}
              disabled={!can.approveClient && !initial.clientPermissionGranted}
              onChange={(e) => {
                const granted = e.target.checked;
                form.setValue("clientPermissionGranted", granted);
                if (!granted && values.status === "PUBLISHED") {
                  form.setValue("status", "DRAFT");
                }
              }}
            />
            {values.clientPermissionGranted ? (
              <span className="bg-espresso text-ivory inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold">
                <Check className="h-3 w-3" aria-hidden="true" />
                <span>Granted</span>
              </span>
            ) : (
              <span className="border-orange text-espresso inline-flex items-center gap-1.5 rounded-full border bg-transparent px-2.5 py-1 text-[11px] font-semibold">
                <Clock className="text-orange h-3 w-3" aria-hidden="true" />
                <span>Pending</span>
              </span>
            )}
            <Checkbox
              label="Featured project"
              checked={values.isFeatured}
              onChange={(e) => form.setValue("isFeatured", e.target.checked)}
            />
          </div>

          <FormField
            id="proj-perm-note"
            label="Permission Note"
            hint="Record date/source of client consent."
          >
            {(props) => (
              <Input
                {...props}
                value={values.permissionNote}
                onChange={(e) =>
                  form.setValue("permissionNote", e.target.value)
                }
              />
            )}
          </FormField>
        </div>
      </div>

      <ProjectGalleryEditor
        mediaIds={values.mediaIds}
        onChange={(update) =>
          form.setValue("mediaIds", update(form.getValues("mediaIds")))
        }
        items={items}
        onItemsChange={setItems}
        onBusyChange={setUploading}
        canUpload={can.upload}
        canApprove={can.approveMedia}
      />

      <LocaleTabs
        activeLocale={locale}
        onChange={setLocale}
        completeness={completeness}
      />

      <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-5 rounded-sm border p-6">
        <FormField
          id={`proj-title-${locale}`}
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

        <div>
          <p className="text-dark-espresso mb-1.5 text-sm font-medium">
            Description ({locale.toUpperCase()})
          </p>
          <RichTextEditor
            lang={locale}
            value={values.translations[locale].descriptionHtml}
            onChange={(html) =>
              form.setValue(`translations.${locale}.descriptionHtml`, html)
            }
            mediaItems={items.filter(
              (item) => item.type !== "VIDEO" && item.clientApproved
            )}
          />
        </div>

        <FormField
          id={`proj-concept-${locale}`}
          label={`Concept (${locale.toUpperCase()})`}
        >
          {(props) => (
            <Textarea
              {...props}
              lang={locale}
              rows={2}
              value={values.translations[locale].concept}
              onChange={(e) =>
                form.setValue(`translations.${locale}.concept`, e.target.value)
              }
            />
          )}
        </FormField>

        <FormField
          id={`proj-services-${locale}`}
          label={`Services Provided (${locale.toUpperCase()})`}
          hint="One service per line."
        >
          {(props) => (
            <Textarea
              {...props}
              lang={locale}
              rows={3}
              value={values.translations[locale].servicesProvidedText}
              onChange={(e) =>
                form.setValue(
                  `translations.${locale}.servicesProvidedText`,
                  e.target.value
                )
              }
            />
          )}
        </FormField>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-espresso space-y-1 text-xs">
          {publishBlocked && <p className="font-medium">{publishBlocked}</p>}
          {missing.length > 0 && (
            <p>Still empty (English): {missing.join(", ")}.</p>
          )}
        </div>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => router.push("/admin/portfolio")}
            className="border-espresso/55 text-espresso hover:bg-espresso/5 inline-flex min-h-11 cursor-pointer items-center rounded-sm border bg-transparent px-5 py-2.5 text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <Button type="submit" variant="primary" disabled={busy || !can.save}>
            {saving ? "Saving..." : "Save Project"}
          </Button>
          <button
            type="button"
            disabled={busy || !can.save || Boolean(publishBlocked)}
            onClick={() => void onPublish()}
            className={
              !publishBlocked
                ? "bg-wine text-ivory hover:bg-espresso inline-flex min-h-11 cursor-pointer items-center rounded-sm px-5 py-2.5 text-sm font-medium transition-colors disabled:opacity-50"
                : "bg-espresso/35 text-ivory inline-flex min-h-11 cursor-not-allowed items-center rounded-sm px-5 py-2.5 text-sm font-medium"
            }
          >
            Publish
          </button>
        </div>
      </div>
    </form>
  );
}
