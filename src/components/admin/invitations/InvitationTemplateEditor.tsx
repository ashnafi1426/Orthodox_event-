"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Trash2, Upload } from "lucide-react";
import type { AppLocale } from "@/modules/i18n/routing";
import {
  getSampleInvitationData,
  type InvitationLayoutConfig,
  type InvitationLayoutVariant,
  type InvitationThemeToken,
} from "@/modules/invitations/layout";
import { saveInvitationTemplateAction } from "@/modules/invitations/admin-actions";
import {
  MediaPickerModal,
  type MediaPickerItem,
} from "@/components/admin/cms/MediaPickerModal";
import { InvitationRenderer } from "@/components/invitations/InvitationRenderer";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";

export interface TemplateEditorProps {
  categories: Array<{ id: string; slug: string; title: string }>;
  mediaItems?: MediaPickerItem[];
  initial?: {
    id: string;
    categoryId: string;
    slug: string;
    previewImage: string | null;
    supportedLocales: AppLocale[];
    styleTags: string[];
    layoutConfig: InvitationLayoutConfig;
    isActive: boolean;
    order: number;
    translations: Record<AppLocale, { title: string; description: string }>;
  };
}

function toSlug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const LOCALES: AppLocale[] = ["en", "am", "om"];
const LOCALE_LABELS: Record<AppLocale, string> = {
  en: "EN",
  am: "አማርኛ",
  om: "Afaan Oromoo",
};

export function InvitationTemplateEditor({
  categories,
  mediaItems = [],
  initial,
}: TemplateEditorProps) {
  const router = useRouter();
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [activeLocale, setActiveLocale] = React.useState<AppLocale>("en");
  const [categoryId, setCategoryId] = React.useState(
    initial?.categoryId ?? categories[0]?.id ?? ""
  );
  const [slug, setSlug] = React.useState(initial?.slug ?? "");
  const [previewImage, setPreviewImage] = React.useState(
    initial?.previewImage ?? ""
  );
  const [supportedLocales, setSupportedLocales] = React.useState<AppLocale[]>(
    initial?.supportedLocales ?? ["en", "am", "om"]
  );
  const [styleTagsText, setStyleTagsText] = React.useState(
    (initial?.styleTags ?? []).join(", ")
  );
  const [isActive, setIsActive] = React.useState(initial?.isActive ?? true);
  const [order, setOrder] = React.useState(initial?.order ?? 0);
  const [translations, setTranslations] = React.useState<
    Record<AppLocale, { title: string; description: string }>
  >(
    initial?.translations ?? {
      en: { title: "", description: "" },
      am: { title: "", description: "" },
      om: { title: "", description: "" },
    }
  );
  const [layoutConfig, setLayoutConfig] =
    React.useState<InvitationLayoutConfig>(
      initial?.layoutConfig ?? {
        version: 1,
        theme: "ivory-wine",
        layoutVariant: "editorial-framed",
        slots: {
          showNames: true,
          showDateTime: true,
          showChurch: true,
          showVenue: true,
          showMapLink: true,
          showPhotos: true,
          maxPhotos: 1,
          showMessage: true,
          showRsvpSection: true,
        },
      }
    );

  const [uploading, setUploading] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [uploadStatus, setUploadStatus] = React.useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [dragActive, setDragActive] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const selectedCategorySlug =
    categories.find((c) => c.id === categoryId)?.slug ?? "";

  const handleTitleChange = (loc: AppLocale, value: string) => {
    setTranslations((prev) => ({
      ...prev,
      [loc]: { ...prev[loc], title: value },
    }));
    // Follow the English title until the slug is changed by hand.
    if (loc === "en" && !initial && slug === toSlug(translations.en.title)) {
      setSlug(toSlug(value));
    }
  };

  const toggleSupportedLocale = (loc: AppLocale) => {
    setSupportedLocales((prev) =>
      prev.includes(loc)
        ? prev.length > 1
          ? prev.filter((l) => l !== loc)
          : prev
        : [...prev, loc]
    );
  };

  const uploadPreviewFile = async (file: File) => {
    setUploading(true);
    setUploadStatus(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "sephelia/invitations");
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
      if (res.ok && uploadedUrl) {
        setPreviewImage(uploadedUrl);
        setUploadStatus({
          ok: true,
          message: "Template preview image uploaded.",
        });
      } else {
        const msg = json.error ?? "Upload failed.";
        setUploadStatus({ ok: false, message: msg });
        setFeedback(msg);
      }
    } catch {
      const msg = "Upload failed. Please try again.";
      setUploadStatus({ ok: false, message: msg });
      setFeedback(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await uploadPreviewFile(file);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    if (uploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      await uploadPreviewFile(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const styleTags = styleTagsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await saveInvitationTemplateAction({
        id: initial?.id,
        categoryId,
        slug,
        previewImage: previewImage || null,
        supportedLocales,
        styleTags,
        layoutConfig,
        isActive,
        order: Number(order) || 0,
        translations,
      });

      setFeedback(res.message);
      if (res.ok && !initial?.id && res.id) {
        router.push(`/admin/invitations/templates/${res.id}`);
        router.refresh();
      } else if (res.ok) {
        router.refresh();
      }
    } catch {
      setFeedback(
        "The template was not saved. Check your connection and try again."
      );
    } finally {
      setSaving(false);
      // The message is above the form, the button below it.
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="grid grid-cols-1 gap-8 xl:grid-cols-12"
    >
      <div className="space-y-6 xl:col-span-7">
        {feedback && (
          <div
            role="status"
            className="border-antique-gold bg-warm-ivory-soft text-dark-espresso rounded-sm border px-4 py-3 text-sm"
          >
            {feedback}
          </div>
        )}

        <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
          <h2 className="text-dark-espresso text-lg font-medium">
            Template Details
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Category
              </label>
              <Select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.title}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Slug
              </label>
              <Input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Sort Order
              </label>
              <Input
                type="number"
                min={0}
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Style Tags (comma-separated)
              </label>
              <Input
                value={styleTagsText}
                onChange={(e) => setStyleTagsText(e.target.value)}
                placeholder="Classic, Editorial, Gold"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <Checkbox
              id="tpl-active"
              label="Active (visible on public site)"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase">
              Supported Languages
            </p>
            <div className="flex flex-wrap gap-2">
              {LOCALES.map((loc) => {
                const active = supportedLocales.includes(loc);
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => toggleSupportedLocale(loc)}
                    className={cn(
                      "min-h-10 rounded-sm border px-3 py-1.5 text-xs font-medium",
                      active
                        ? "border-royal-wine bg-royal-wine text-warm-ivory"
                        : "border-warm-ivory-border bg-warm-ivory text-dark-espresso"
                    )}
                  >
                    {LOCALE_LABELS[loc]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-semibold uppercase">
              Template Preview Artwork
            </label>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              className={cn(
                "flex flex-col gap-4 rounded-xl border-2 border-dashed p-4 transition-colors sm:flex-row sm:items-center",
                dragActive
                  ? "border-wine bg-espresso/5"
                  : "border-espresso/30 bg-ivory"
              )}
            >
              {previewImage ? (
                <div className="border-espresso/15 bg-ivory relative h-28 w-24 shrink-0 overflow-hidden rounded-lg border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewImage}
                    alt="Template preview"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="text-espresso/50 border-espresso/15 bg-espresso/[0.03] flex h-28 w-24 shrink-0 flex-col items-center justify-center rounded-lg border text-center">
                  <ImagePlus className="h-6 w-6" aria-hidden="true" />
                  <span className="mt-1 text-[10px] font-medium">No image</span>
                </div>
              )}

              <div className="min-w-0 flex-1 space-y-2.5">
                <p className="text-espresso/75 text-xs">
                  Drag and drop a template image here, upload a new file, or
                  pick from your Media Library.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.avif"
                    className="hidden"
                    disabled={uploading}
                    onChange={handleImageUpload}
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-wine text-ivory hover:bg-wine/90 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors disabled:opacity-60"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uploading ? "Uploading..." : "Upload Image"}</span>
                  </button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setPickerOpen(true)}
                  >
                    Choose from Media Library
                  </Button>
                  {previewImage && (
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewImage("");
                        setUploadStatus(null);
                      }}
                      className="border-espresso/25 text-espresso hover:bg-espresso/5 inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border px-3 text-xs font-medium transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                <Input
                  value={previewImage}
                  onChange={(e) => setPreviewImage(e.target.value)}
                  placeholder="Or paste image URL (https://... or /uploads/...)"
                />
                {uploadStatus && (
                  <p
                    className={cn(
                      "text-xs font-medium",
                      uploadStatus.ok ? "text-espresso" : "text-wine"
                    )}
                  >
                    {uploadStatus.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <MediaPickerModal
            open={pickerOpen}
            onClose={() => setPickerOpen(false)}
            items={mediaItems}
            onSelect={(item) => setPreviewImage(item.url)}
          />
        </div>

        {/* Locale Tabs */}
        <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
          <div className="border-warm-ivory-border flex flex-wrap gap-2 border-b pb-3">
            {LOCALES.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setActiveLocale(loc)}
                className={cn(
                  "rounded-sm px-3 py-1.5 text-xs font-medium",
                  activeLocale === loc
                    ? "bg-royal-wine text-warm-ivory"
                    : "bg-warm-ivory text-dark-espresso"
                )}
              >
                {LOCALE_LABELS[loc]}{" "}
                {translations[loc].title.trim() ? "✓" : "•"}
              </button>
            ))}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase">
              Title ({LOCALE_LABELS[activeLocale]})
            </label>
            <Input
              lang={activeLocale}
              value={translations[activeLocale].title}
              onChange={(e) => handleTitleChange(activeLocale, e.target.value)}
              required={activeLocale === "en"}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase">
              Description ({LOCALE_LABELS[activeLocale]})
            </label>
            <Textarea
              lang={activeLocale}
              rows={3}
              value={translations[activeLocale].description}
              onChange={(e) =>
                setTranslations((prev) => ({
                  ...prev,
                  [activeLocale]: {
                    ...prev[activeLocale],
                    description: e.target.value,
                  },
                }))
              }
            />
          </div>
        </div>

        {/* LayoutConfig Editor */}
        <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
          <h2 className="text-dark-espresso text-lg font-medium">
            Layout Configuration (v1)
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Brand Theme Token
              </label>
              <Select
                value={layoutConfig.theme}
                onChange={(e) =>
                  setLayoutConfig((prev) => ({
                    ...prev,
                    theme: e.target.value as InvitationThemeToken,
                  }))
                }
              >
                <option value="ivory-wine">Warm Ivory &amp; Royal Wine</option>
                <option value="espresso-gold">
                  Dark Espresso &amp; Antique Gold
                </option>
                <option value="wine-ivory">
                  Royal Wine Header &amp; Ivory
                </option>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Layout Variant
              </label>
              <Select
                value={layoutConfig.layoutVariant}
                onChange={(e) =>
                  setLayoutConfig((prev) => ({
                    ...prev,
                    layoutVariant: e.target.value as InvitationLayoutVariant,
                  }))
                }
              >
                <option value="editorial-framed">Editorial Framed</option>
                <option value="ceremonial-arch">Ceremonial Arch</option>
                <option value="split-portrait">Split Portrait</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
            {(
              [
                ["showNames", "Names"],
                ["showDateTime", "Date & Time"],
                ["showChurch", "Church"],
                ["showVenue", "Venue"],
                ["showMapLink", "Map Link"],
                ["showPhotos", "Photos"],
                ["showMessage", "Message"],
                ["showRsvpSection", "RSVP Section"],
              ] as const
            ).map(([slotKey, label]) => (
              <Checkbox
                key={slotKey}
                id={`slot-${slotKey}`}
                label={label}
                checked={layoutConfig.slots[slotKey]}
                onChange={(e) =>
                  setLayoutConfig((prev) => ({
                    ...prev,
                    slots: { ...prev.slots, [slotKey]: e.target.checked },
                  }))
                }
              />
            ))}
          </div>
        </div>

        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          {saving ? "Saving..." : "Save Template"}
        </Button>
      </div>

      {/* Live Preview */}
      <div className="space-y-4 xl:col-span-5">
        <div className="sticky top-6 space-y-3">
          <h2 className="text-royal-wine text-sm font-semibold tracking-wider uppercase">
            Live Renderer Preview ({LOCALE_LABELS[activeLocale]})
          </h2>
          <InvitationRenderer
            locale={activeLocale}
            layoutConfig={layoutConfig}
            data={getSampleInvitationData(activeLocale, selectedCategorySlug)}
          />
        </div>
      </div>
    </form>
  );
}
