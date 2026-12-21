"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { GripVertical, X } from "lucide-react";
import type { AppLocale } from "@/modules/i18n/routing";
import { savePortfolioProjectAction } from "@/modules/portfolio/actions";
import { slugify } from "@/modules/content/sanitize";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SephImage } from "@/components/ui/SephImage";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/admin/ToastContext";
import { LocaleTabs } from "./LocaleTabs";
import { RichTextEditor } from "./RichTextEditor";
import { MediaPickerModal, type MediaPickerItem } from "./MediaPickerModal";

export type PortfolioCategoryType =
  | "ORTHODOX_WEDDING"
  | "BAPTISM_CHRISTENING"
  | "RELIGIOUS_CELEBRATION"
  | "FAMILY_EVENT"
  | "CHURCH_EVENT"
  | "CORPORATE_INSTITUTIONAL";

export interface PortfolioFormValues {
  id?: string;
  slug: string;
  category: PortfolioCategoryType;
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
}: {
  initial: PortfolioFormValues;
  mediaItems: MediaPickerItem[];
}) {
  const router = useRouter();
  const { addToast } = useToast();
  const [locale, setLocale] = React.useState<AppLocale>("en");
  const [saving, setSaving] = React.useState(false);
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);

  const form = useForm<PortfolioFormValues>({ defaultValues: initial });
  const values = form.watch();

  const completeness: Record<AppLocale, boolean> = {
    en: Boolean(values.translations.en.title.trim()),
    am: Boolean(values.translations.am.title.trim()),
    om: Boolean(values.translations.om.title.trim()),
  };

  const mediaMap = new Map(mediaItems.map((m) => [m.id, m]));

  const onSubmit = form.handleSubmit(async (data) => {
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
        status: data.status,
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
    } finally {
      setSaving(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="border-warm-ivory-border bg-warm-ivory-soft grid grid-cols-1 gap-4 rounded-sm border p-6 md:grid-cols-3">
        <FormField id="proj-category" label="Category" required>
          {(props) => (
            <Select
              {...props}
              value={values.category}
              onChange={(e) =>
                form.setValue(
                  "category",
                  e.target.value as PortfolioCategoryType
                )
              }
            >
              <option value="ORTHODOX_WEDDING">Orthodox Wedding</option>
              <option value="BAPTISM_CHRISTENING">Baptism & Christening</option>
              <option value="RELIGIOUS_CELEBRATION">
                Religious Celebration
              </option>
              <option value="FAMILY_EVENT">Family Event</option>
              <option value="CHURCH_EVENT">Church Event</option>
              <option value="CORPORATE_INSTITUTIONAL">
                Corporate & Institutional
              </option>
            </Select>
          )}
        </FormField>

        <FormField id="proj-slug" label="URL Slug" required>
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

        <FormField id="proj-status" label="Status">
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

        <div className="border-warm-ivory-border space-y-3 border-t pt-4 md:col-span-3">
          <div className="flex flex-wrap gap-6">
            <Checkbox
              label="Client permission granted to publish photos & details"
              checked={values.clientPermissionGranted}
              onChange={(e) =>
                form.setValue("clientPermissionGranted", e.target.checked)
              }
            />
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

      {/* Drag-and-Drop Gallery Order */}
      <section className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-dark-espresso text-lg font-medium">
              Project Gallery (Drag to Reorder)
            </h2>
            <p className="text-dark-espresso-muted text-xs">
              Only published when client permission is granted.
            </p>
          </div>
          <Button variant="secondary" onClick={() => setPickerOpen(true)}>
            Add Image
          </Button>
        </div>

        {values.mediaIds.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {values.mediaIds.map((mediaId, idx) => {
              const item = mediaMap.get(mediaId);
              if (!item) return null;
              return (
                <div
                  key={mediaId}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex === null || dragIndex === idx) return;
                    const next = [...values.mediaIds];
                    const [moved] = next.splice(dragIndex, 1);
                    if (moved) {
                      next.splice(idx, 0, moved);
                      form.setValue("mediaIds", next);
                    }
                    setDragIndex(null);
                  }}
                  className="group border-warm-ivory-border bg-warm-ivory-muted relative aspect-[4/3] cursor-grab overflow-hidden rounded-sm border"
                >
                  <SephImage
                    src={item.url}
                    alt={item.altText.en || item.caption || "Project media"}
                    fill
                  />
                  <div className="bg-dark-espresso/70 text-warm-ivory absolute top-1 left-1 rounded-sm p-1">
                    <GripVertical className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <button
                    type="button"
                    aria-label="Remove image from project"
                    onClick={() =>
                      form.setValue(
                        "mediaIds",
                        values.mediaIds.filter((id) => id !== mediaId)
                      )
                    }
                    className="bg-dark-espresso/70 text-warm-ivory hover:bg-royal-wine absolute top-1 right-1 cursor-pointer rounded-sm p-1"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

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
              onChange={(e) =>
                form.setValue(`translations.${locale}.title`, e.target.value)
              }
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
            mediaItems={mediaItems}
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

      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={() => router.push("/admin/portfolio")}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "Saving..." : "Save Project"}
        </Button>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        items={mediaItems}
        onSelect={(item) => {
          if (!values.mediaIds.includes(item.id)) {
            form.setValue("mediaIds", [...values.mediaIds, item.id]);
          }
        }}
      />
    </form>
  );
}
