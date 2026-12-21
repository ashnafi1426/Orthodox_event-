"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Film, UploadCloud } from "lucide-react";
import {
  deleteMediaAssetAction,
  updateMediaMetadataAction,
} from "@/modules/media/actions";
import type { MediaUsageLocation } from "@/modules/media/usage";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { SephImage } from "@/components/ui/SephImage";
import { cn } from "@/lib/cn";
import { ConfirmDialog } from "./ConfirmDialog";
import { EmptyState } from "./EmptyState";
import { useToast } from "./ToastContext";

export interface MediaAssetRow {
  id: string;
  type: "IMAGE" | "VIDEO";
  provider: string;
  publicId: string;
  url: string;
  width: number | null;
  height: number | null;
  altText: { en?: string; am?: string; om?: string };
  caption: string | null;
  folder: string;
  tags: string[];
  clientApproved: boolean;
  focalX: number;
  focalY: number;
  mimeType: string;
  size: number;
  createdAt: string;
}

interface UploadProgressItem {
  id: string;
  name: string;
  progress: number;
  error?: string;
}

type GalleryFilter = "ALL" | "AWAITING" | "APPROVED" | "VIDEO";

export function GalleryManager({
  assets,
  canApproveClient = false,
  canDelete = false,
}: {
  assets: MediaAssetRow[];
  canApproveClient?: boolean;
  canDelete?: boolean;
}) {
  const router = useRouter();
  const { addToast } = useToast();

  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<GalleryFilter>("ALL");
  const [showUploadZone, setShowUploadZone] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const [uploads, setUploads] = React.useState<UploadProgressItem[]>([]);

  const [selectedId, setSelectedId] = React.useState<string | null>(
    assets[0]?.id ?? null
  );
  const [focalModalOpen, setFocalModalOpen] = React.useState(false);

  const selectedAsset =
    assets.find((a) => a.id === selectedId) ?? assets[0] ?? null;

  const [altEn, setAltEn] = React.useState(selectedAsset?.altText.en ?? "");
  const [altAm, setAltAm] = React.useState(selectedAsset?.altText.am ?? "");
  const [altOm, setAltOm] = React.useState(selectedAsset?.altText.om ?? "");
  const [caption, setCaption] = React.useState(selectedAsset?.caption ?? "");
  const [folder, setFolder] = React.useState(
    selectedAsset?.folder || "sephelia/gallery"
  );
  const [tagsText, setTagsText] = React.useState(
    (selectedAsset?.tags ?? []).join(", ")
  );
  const [clientApproved, setClientApproved] = React.useState(
    selectedAsset?.clientApproved ?? false
  );
  const [focalX, setFocalX] = React.useState(selectedAsset?.focalX ?? 0.5);
  const [focalY, setFocalY] = React.useState(selectedAsset?.focalY ?? 0.5);
  const [saving, setSaving] = React.useState(false);

  const [deleting, setDeleting] = React.useState<MediaAssetRow | null>(null);
  const [deleteBlockedUsedIn, setDeleteBlockedUsedIn] = React.useState<
    MediaUsageLocation[] | null
  >(null);

  const syncFormFromAsset = React.useCallback((asset: MediaAssetRow | null) => {
    setAltEn(asset?.altText.en ?? "");
    setAltAm(asset?.altText.am ?? "");
    setAltOm(asset?.altText.om ?? "");
    setCaption(asset?.caption ?? "");
    setFolder(asset?.folder || "sephelia/gallery");
    setTagsText((asset?.tags ?? []).join(", "));
    setClientApproved(asset?.clientApproved ?? false);
    setFocalX(asset?.focalX ?? 0.5);
    setFocalY(asset?.focalY ?? 0.5);
  }, []);

  const selectAsset = (asset: MediaAssetRow) => {
    setSelectedId(asset.id);
    syncFormFromAsset(asset);
  };

  const uploadSingleFile = (file: File, replaceId?: string) => {
    const uploadId = `${Date.now()}-${file.name}`;
    setUploads((prev) => [
      ...prev,
      { id: uploadId, name: file.name, progress: 0 },
    ]);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media/upload");

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      const pct = Math.round((event.loaded / event.total) * 100);
      setUploads((prev) =>
        prev.map((u) => (u.id === uploadId ? { ...u, progress: pct } : u))
      );
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        setUploads((prev) => prev.filter((u) => u.id !== uploadId));
        addToast({
          title: replaceId ? "Media replaced" : "Media uploaded",
          description: file.name,
          tone: "success",
        });
        if (replaceId) setFocalModalOpen(false);
        router.refresh();
      } else {
        let message = "Upload failed";
        try {
          const parsed = JSON.parse(xhr.responseText) as { error?: string };
          if (parsed.error) message = parsed.error;
        } catch {}
        setUploads((prev) =>
          prev.map((u) => (u.id === uploadId ? { ...u, error: message } : u))
        );
        addToast({ title: message, tone: "error" });
      }
    };

    xhr.onerror = () => {
      setUploads((prev) =>
        prev.map((u) =>
          u.id === uploadId ? { ...u, error: "Network error" } : u
        )
      );
      addToast({ title: "Network error during upload", tone: "error" });
    };

    const body = new FormData();
    body.append("file", file);
    if (replaceId) {
      body.append("replaceId", replaceId);
    }
    xhr.send(body);
  };

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    Array.from(fileList).forEach((file) => uploadSingleFile(file));
  };

  const handleSaveMetadata = async (
    e: React.FormEvent,
    forceApprove?: boolean
  ) => {
    e.preventDefault();
    if (!selectedAsset) return;
    setSaving(true);
    try {
      const tags = tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const nextApproved =
        typeof forceApprove === "boolean" ? forceApprove : clientApproved;
      const res = await updateMediaMetadataAction({
        id: selectedAsset.id,
        altText: { en: altEn, am: altAm, om: altOm },
        caption: caption || null,
        folder: folder.trim() || "sephelia/gallery",
        tags,
        focalX,
        focalY,
        ...(canApproveClient ? { clientApproved: nextApproved } : {}),
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        if (typeof forceApprove === "boolean") setClientApproved(forceApprove);
        setFocalModalOpen(false);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      const res = await deleteMediaAssetAction(deleting.id);
      if (!res.ok && res.usedIn) {
        setDeleteBlockedUsedIn(res.usedIn);
        setDeleting(null);
        addToast({ title: res.message, tone: "error" });
        return;
      }
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      setDeleting(null);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const awaitingCount = assets.filter((a) => !a.clientApproved).length;
  const approvedCount = assets.filter((a) => a.clientApproved).length;
  const videoCount = assets.filter((a) => a.type === "VIDEO").length;

  const filtered = assets.filter((asset) => {
    if (filter === "AWAITING" && asset.clientApproved) return false;
    if (filter === "APPROVED" && !asset.clientApproved) return false;
    if (filter === "VIDEO" && asset.type !== "VIDEO") return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      asset.publicId.toLowerCase().includes(q) ||
      (asset.caption ?? "").toLowerCase().includes(q) ||
      (asset.altText.en ?? "").toLowerCase().includes(q) ||
      (asset.altText.am ?? "").toLowerCase().includes(q) ||
      (asset.altText.om ?? "").toLowerCase().includes(q)
    );
  });

  const filterPills: Array<{ id: GalleryFilter; label: string }> = [
    { id: "ALL", label: "All media" },
    { id: "AWAITING", label: `Awaiting client approval ${awaitingCount}` },
    { id: "APPROVED", label: `Approved ${approvedCount}` },
    { id: "VIDEO", label: videoCount > 0 ? `Videos ${videoCount}` : "Videos" },
  ];

  return (
    <div className="space-y-6">
      {/* Header Row matching editorial mockup */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl">
            Gallery
          </h1>
          <p className="text-dark-espresso-muted mt-1 text-sm">
            Photos and videos of completed events
          </p>
        </div>
        <Button
          variant="primary"
          className="rounded-lg"
          onClick={() => setShowUploadZone((v) => !v)}
        >
          Upload media
        </Button>
      </div>

      {/* Filter Pills & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {filterPills.map((pill) => {
            const active = filter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilter(pill.id)}
                className={cn(
                  "inline-flex min-h-9 cursor-pointer items-center rounded-full px-4 text-xs font-medium transition-colors",
                  active
                    ? "bg-royal-wine text-warm-ivory"
                    : "border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso hover:bg-warm-ivory-muted border"
                )}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <Input
          aria-label="Search gallery"
          placeholder="Search media..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-xs"
        />
      </div>

      {/* Expandable Drag-and-Drop Multi-Upload Zone */}
      {(showUploadZone || assets.length === 0) && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
            isDragging
              ? "border-royal-wine bg-royal-wine-tint"
              : "border-warm-ivory-border bg-warm-ivory-soft"
          }`}
        >
          <UploadCloud className="text-royal-wine h-8 w-8" aria-hidden="true" />
          <p className="text-dark-espresso mt-3 text-sm font-medium">
            Drag and drop images or videos here
          </p>
          <p className="text-dark-espresso-muted mt-1 text-xs">
            Allowed: JPG, PNG, WebP, AVIF (max 10 MB), MP4, WebM (max 200 MB).
            EXIF GPS metadata is stripped automatically.
          </p>
          <label className="bg-royal-wine text-warm-ivory hover:bg-royal-wine-hover mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-lg px-4 py-2 text-sm font-medium">
            <span>Select Files</span>
            <input
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.avif,.mp4,.webm"
              className="sr-only"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </label>
        </div>
      )}

      {uploads.length > 0 && (
        <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-2 rounded-xl border p-4">
          {uploads.map((u) => (
            <div key={u.id} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-dark-espresso font-medium">{u.name}</span>
                <span className="text-dark-espresso-muted">
                  {u.error ? u.error : `${u.progress}%`}
                </span>
              </div>
              <div className="bg-warm-ivory-muted h-2 w-full overflow-hidden rounded-full">
                <div
                  className={`h-full transition-all ${
                    u.error ? "bg-royal-wine" : "bg-antique-gold"
                  }`}
                  style={{ width: `${u.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {deleteBlockedUsedIn && (
        <div
          role="alert"
          className="border-royal-wine bg-royal-wine-tint text-dark-espresso rounded-xl border p-4 text-sm"
        >
          <p className="text-royal-wine font-medium">
            Cannot delete media asset because it is currently in use:
          </p>
          <ul className="mt-2 list-disc pl-5 text-xs">
            {deleteBlockedUsedIn.map((loc) => (
              <li key={`${loc.kind}-${loc.id}`}>{loc.label}</li>
            ))}
          </ul>
          <Button
            variant="ghost"
            className="mt-2"
            onClick={() => setDeleteBlockedUsedIn(null)}
          >
            Dismiss
          </Button>
        </div>
      )}

      {/* 2-Column Main Layout: 3-column Media Grid + Right Sticky Inspector */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No media assets found"
          description="Upload images or videos above to populate the media gallery."
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left: 3-column media grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8 xl:grid-cols-3">
            {filtered.map((asset) => {
              const isSelected = selectedAsset?.id === asset.id;
              const label = asset.caption || asset.altText.en || asset.publicId;
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => selectAsset(asset)}
                  className={cn(
                    "bg-warm-ivory-soft flex cursor-pointer flex-col rounded-xl border p-3 text-left transition-all",
                    isSelected
                      ? "border-royal-wine ring-royal-wine/25 ring-2"
                      : "border-warm-ivory-border hover:border-royal-wine/50"
                  )}
                >
                  <div className="bg-dark-espresso relative aspect-[4/3] w-full overflow-hidden rounded-lg">
                    {asset.type === "IMAGE" ? (
                      <SephImage
                        src={asset.url}
                        alt={asset.altText.en || label}
                        fill
                        focalX={asset.focalX}
                        focalY={asset.focalY}
                        sizes="(max-width: 768px) 100vw, 25vw"
                      />
                    ) : (
                      <div className="bg-dark-espresso text-warm-ivory flex h-full w-full items-center justify-center">
                        <Film className="h-9 w-9" aria-hidden="true" />
                      </div>
                    )}
                    <div className="from-dark-espresso/85 via-dark-espresso/40 pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t to-transparent px-3 pt-6 pb-2">
                      <p className="text-warm-ivory truncate text-xs font-medium">
                        {label}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                        asset.clientApproved
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-amber-100 text-amber-900"
                      )}
                    >
                      {asset.clientApproved ? "Approved" : "Awaiting approval"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Media details inspector */}
          {selectedAsset && (
            <aside className="border-warm-ivory-border bg-warm-ivory-soft rounded-xl border p-6 lg:sticky lg:top-20 lg:col-span-4">
              <h2 className="text-dark-espresso font-serif text-2xl font-medium">
                Media details
              </h2>
              <p className="text-dark-espresso-muted mt-0.5 truncate text-xs">
                {selectedAsset.caption ||
                  selectedAsset.altText.en ||
                  selectedAsset.publicId}
              </p>

              <form
                onSubmit={(e) =>
                  handleSaveMetadata(
                    e,
                    canApproveClient && !selectedAsset.clientApproved
                      ? true
                      : undefined
                  )
                }
                className="mt-5 space-y-4"
              >
                <FormField id="inspector-alt-en" label="Alt text (English)">
                  {(props) => (
                    <Input
                      {...props}
                      value={altEn}
                      onChange={(e) => setAltEn(e.target.value)}
                    />
                  )}
                </FormField>

                <FormField id="inspector-alt-am" label="Alt text (አማርኛ)">
                  {(props) => (
                    <Input
                      {...props}
                      lang="am"
                      value={altAm}
                      onChange={(e) => setAltAm(e.target.value)}
                    />
                  )}
                </FormField>

                <FormField
                  id="inspector-alt-om"
                  label="Alt text (Afaan Oromoo)"
                >
                  {(props) => (
                    <Input
                      {...props}
                      lang="om"
                      value={altOm}
                      onChange={(e) => setAltOm(e.target.value)}
                    />
                  )}
                </FormField>

                <FormField id="inspector-caption" label="Caption">
                  {(props) => (
                    <Input
                      {...props}
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                    />
                  )}
                </FormField>

                <label className="text-dark-espresso flex items-start gap-2.5 pt-1 text-xs leading-relaxed">
                  <input
                    type="checkbox"
                    checked={clientApproved}
                    disabled={!canApproveClient}
                    onChange={(e) => setClientApproved(e.target.checked)}
                    className="accent-royal-wine mt-0.5 h-4 w-4"
                  />
                  <span>
                    The client gave written permission to publish this media
                  </span>
                </label>

                <Button
                  type="submit"
                  variant="primary"
                  disabled={saving}
                  className="w-full rounded-lg"
                >
                  {saving
                    ? "Saving..."
                    : canApproveClient && !selectedAsset.clientApproved
                      ? "Mark as client-approved"
                      : "Save media details"}
                </Button>

                <p className="text-dark-espresso-muted text-xs leading-relaxed">
                  Only the Portfolio Manager and Super Administrator can
                  approve. Unapproved media never shows on the public site.
                </p>

                <div className="border-warm-ivory-border flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                  <button
                    type="button"
                    onClick={() => setFocalModalOpen(true)}
                    className="text-royal-wine cursor-pointer text-xs font-medium hover:underline"
                  >
                    Focal point, folder &amp; replace
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => setDeleting(selectedAsset)}
                      className="text-dark-espresso-muted hover:text-royal-wine cursor-pointer text-xs font-medium"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </form>
            </aside>
          )}
        </div>
      )}

      {/* Focal Point, Folder/Tags & Replace Modal */}
      <Modal
        open={focalModalOpen && Boolean(selectedAsset)}
        onClose={() => setFocalModalOpen(false)}
        title="Focal Point, Folder & Replace"
        closeLabel="Close"
        className="max-w-2xl"
      >
        {selectedAsset && (
          <form onSubmit={(e) => handleSaveMetadata(e)} className="space-y-5">
            {selectedAsset.type === "IMAGE" && (
              <div>
                <p className="text-dark-espresso mb-2 text-sm font-medium">
                  Focal Point Picker ({Math.round(focalX * 100)}%,{" "}
                  {Math.round(focalY * 100)}%)
                </p>
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Click to set image focal point"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = Math.min(
                      1,
                      Math.max(0, (e.clientX - rect.left) / rect.width)
                    );
                    const y = Math.min(
                      1,
                      Math.max(0, (e.clientY - rect.top) / rect.height)
                    );
                    setFocalX(Number(x.toFixed(2)));
                    setFocalY(Number(y.toFixed(2)));
                  }}
                  className="border-warm-ivory-border relative aspect-[16/9] w-full cursor-crosshair overflow-hidden rounded-sm border"
                >
                  <SephImage
                    src={selectedAsset.url}
                    alt={altEn || "Focal point preview"}
                    fill
                    focalX={focalX}
                    focalY={focalY}
                  />
                  <span
                    aria-hidden="true"
                    className="border-warm-ivory bg-royal-wine/80 pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow"
                    style={{
                      left: `${focalX * 100}%`,
                      top: `${focalY * 100}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="modal-folder" label="Folder">
                {(props) => (
                  <Input
                    {...props}
                    value={folder}
                    onChange={(e) => setFolder(e.target.value)}
                  />
                )}
              </FormField>

              <FormField
                id="modal-tags"
                label="Tags"
                hint="Comma-separated (e.g. teklil, reception)"
              >
                {(props) => (
                  <Input
                    {...props}
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                  />
                )}
              </FormField>
            </div>

            <div className="border-warm-ivory-border border-t pt-4">
              <label className="border-warm-ivory-border text-dark-espresso hover:bg-warm-ivory-muted inline-flex min-h-11 cursor-pointer items-center rounded-sm border px-4 text-xs font-medium">
                <span>Replace File</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.avif,.mp4,.webm"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadSingleFile(f, selectedAsset.id);
                  }}
                />
              </label>
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setFocalModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDeleteConfirm}
        busy={saving}
        title="Delete Media Asset"
        description="This action cannot be undone. Assets referenced by portfolio projects, services, pages, or blog posts will be blocked from deletion."
        confirmLabel="Delete"
      />
    </div>
  );
}
