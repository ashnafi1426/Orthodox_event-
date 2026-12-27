"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { AppLocale } from "@/modules/i18n/routing";
import {
  deleteServiceCategoryAction,
  saveServiceCategoryAction,
} from "@/modules/services/actions";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useToast } from "@/components/admin/ToastContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { SephImage } from "@/components/ui/SephImage";
import { Textarea } from "@/components/ui/Textarea";
import { LocaleTabs } from "./LocaleTabs";
import { MediaPickerModal, type MediaPickerItem } from "./MediaPickerModal";

type CategoryTexts = Record<AppLocale, { title: string; description: string }>;

export interface ServiceCategoryItem {
  id: string;
  slug: string;
  order: number;
  image: string | null;
  /** Shown while no own photo is chosen. */
  defaultImage: string | null;
  serviceCount: number;
  translations: CategoryTexts;
}

const NEW = "new";
const LOCALES: AppLocale[] = ["en", "am", "om"];

export function ServiceCategoriesCard({
  categories,
  mediaItems,
  can,
}: {
  categories: ServiceCategoryItem[];
  mediaItems: MediaPickerItem[];
  can: { create: boolean; update: boolean; delete: boolean };
}) {
  const router = useRouter();
  const { addToast } = useToast();
  const [editing, setEditing] = React.useState<string | null>(null);
  const [deleting, setDeleting] = React.useState<ServiceCategoryItem | null>(
    null
  );
  const [busy, setBusy] = React.useState(false);

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      const res = await deleteServiceCategoryAction(deleting.id);
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) router.refresh();
    } catch {
      addToast({ title: "The category was not deleted.", tone: "error" });
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  };

  const nextOrder = Math.max(0, ...categories.map((c) => c.order)) + 1;

  return (
    <section
      id="categories"
      aria-labelledby="service-categories-heading"
      className="border-warm-ivory-border bg-warm-ivory-soft scroll-mt-24 space-y-5 rounded-xl border p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="service-categories-heading"
            className="text-dark-espresso font-serif text-2xl font-medium"
          >
            Service Categories
          </h2>
          <p className="text-dark-espresso-muted mt-1 text-xs">
            Edit the title, description and photo of each category in all three
            languages. A category is visible on the website when it has at least
            one published service.
          </p>
        </div>
        {can.create && editing !== NEW && (
          <Button variant="secondary" onClick={() => setEditing(NEW)}>
            <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
            New Category
          </Button>
        )}
      </div>

      {editing === NEW && (
        <CategoryForm
          initial={{
            id: "",
            slug: "",
            order: nextOrder,
            image: null,
            defaultImage: null,
            serviceCount: 0,
            translations: {
              en: { title: "", description: "" },
              am: { title: "", description: "" },
              om: { title: "", description: "" },
            },
          }}
          mediaItems={mediaItems}
          onClose={() => setEditing(null)}
        />
      )}

      <ul className="divide-warm-ivory-border border-warm-ivory-border divide-y border-y">
        {categories.map((cat) => {
          const image = cat.image || cat.defaultImage;
          const title = cat.translations.en.title || cat.slug;
          return (
            <li key={cat.id} className="py-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="bg-warm-ivory-muted relative h-16 w-24 shrink-0 overflow-hidden rounded-md">
                  {image && <SephImage src={image} alt="" fill sizes="96px" />}
                </div>
                <div className="min-w-0 flex-1 basis-60">
                  <p className="text-dark-espresso text-sm font-semibold">
                    {title}
                  </p>
                  <p className="text-dark-espresso-muted line-clamp-2 text-xs">
                    {cat.translations.en.description || "No description yet"}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    {LOCALES.map((l) => (
                      <Badge
                        key={l}
                        variant={cat.translations[l].title ? "gold" : "neutral"}
                      >
                        {l.toUpperCase()}
                      </Badge>
                    ))}
                    <span className="text-dark-espresso-muted text-xs">
                      {cat.serviceCount} service(s)
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  {can.update && (
                    <Button
                      variant="secondary"
                      aria-label={`Edit category ${title}`}
                      onClick={() =>
                        setEditing(editing === cat.id ? null : cat.id)
                      }
                    >
                      <Pencil className="mr-2 h-4 w-4" aria-hidden="true" />
                      Edit
                    </Button>
                  )}
                  {can.delete && (
                    <Button
                      variant="ghost"
                      aria-label={`Delete category ${title}`}
                      onClick={() => setDeleting(cat)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </div>
              {editing === cat.id && (
                <CategoryForm
                  initial={cat}
                  mediaItems={mediaItems}
                  onClose={() => setEditing(null)}
                />
              )}
            </li>
          );
        })}
      </ul>

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        busy={busy}
        title="Delete Category"
        description="Only a category without services can be deleted."
        confirmLabel="Delete"
      />
    </section>
  );
}

function CategoryForm({
  initial,
  mediaItems,
  onClose,
}: {
  initial: ServiceCategoryItem;
  mediaItems: MediaPickerItem[];
  onClose: () => void;
}) {
  const router = useRouter();
  const { addToast } = useToast();
  const [locale, setLocale] = React.useState<AppLocale>("en");
  const [texts, setTexts] = React.useState(initial.translations);
  const [order, setOrder] = React.useState(initial.order);
  const [image, setImage] = React.useState(initial.image ?? "");
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const prefix = `cat-${initial.id || NEW}`;

  const change = (field: "title" | "description", value: string) =>
    setTexts((prev) => ({
      ...prev,
      [locale]: { ...prev[locale], [field]: value },
    }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveServiceCategoryAction({
        id: initial.id || undefined,
        order,
        image,
        translations: texts,
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        router.refresh();
        onClose();
      }
    } catch {
      addToast({ title: "The category was not saved.", tone: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={save}
      aria-label={initial.id ? "Edit category" : "New category"}
      className="border-warm-ivory-border bg-warm-ivory mt-4 space-y-4 rounded-lg border p-4"
    >
      <LocaleTabs
        activeLocale={locale}
        onChange={setLocale}
        completeness={{
          en: Boolean(texts.en.title.trim()),
          am: Boolean(texts.am.title.trim()),
          om: Boolean(texts.om.title.trim()),
        }}
      />
      <FormField
        id={`${prefix}-title`}
        label={`Category Title (${locale.toUpperCase()})`}
        required={locale === "en"}
      >
        {(props) => (
          <Input
            {...props}
            lang={locale}
            maxLength={200}
            value={texts[locale].title}
            onChange={(e) => change("title", e.target.value)}
          />
        )}
      </FormField>
      <FormField
        id={`${prefix}-description`}
        label={`Category Description (${locale.toUpperCase()})`}
      >
        {(props) => (
          <Textarea
            {...props}
            lang={locale}
            rows={3}
            maxLength={2000}
            value={texts[locale].description}
            onChange={(e) => change("description", e.target.value)}
          />
        )}
      </FormField>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <FormField
          id={`${prefix}-image`}
          label="Photo"
          className="sm:col-span-3"
        >
          {(props) => (
            <div className="flex gap-2">
              <Input
                {...props}
                readOnly
                value={image}
                placeholder="Standard photo"
              />
              <Button variant="secondary" onClick={() => setPickerOpen(true)}>
                Choose
              </Button>
              {image && (
                <Button variant="ghost" onClick={() => setImage("")}>
                  Remove
                </Button>
              )}
            </div>
          )}
        </FormField>
        <FormField id={`${prefix}-order`} label="Display Order">
          {(props) => (
            <Input
              {...props}
              type="number"
              min={0}
              max={999}
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
            />
          )}
        </FormField>
      </div>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "Saving..." : "Save Category"}
        </Button>
      </div>
      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        items={mediaItems}
        onSelect={(item) => setImage(item.url)}
      />
    </form>
  );
}
