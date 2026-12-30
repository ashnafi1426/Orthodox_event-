"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  Clock,
  ExternalLink,
  Film,
  Filter,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  UploadCloud,
  X,
} from "lucide-react";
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
import { RoleDashboardHeaderCard } from "./DashboardRolePrimitives";
import { useAdminI18n } from "./AdminI18nContext";
import { EmptyState } from "./EmptyState";
import { RowActionMenu, type RowActionItem } from "./RowActionMenu";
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
  file?: File;
}

type GalleryFilter = "ALL" | "AWAITING" | "APPROVED" | "IMAGE" | "VIDEO";

const DEFAULT_FOLDERS = ["sephelia/gallery", "sephelia/portfolio"];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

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
  const { t } = useAdminI18n();
  const { addToast } = useToast();

  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<GalleryFilter>("ALL");
  const [folderFilter, setFolderFilter] = React.useState("ALL");
  const [uploadFolder, setUploadFolder] = React.useState("sephelia/gallery");
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const [showUploadZone, setShowUploadZone] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const [uploads, setUploads] = React.useState<UploadProgressItem[]>([]);

  const [selectedId, setSelectedId] = React.useState<string | null>(
    assets[0]?.id ?? null
  );
  const [detailModalOpen, setDetailModalOpen] = React.useState(false);
  const [viewAsset, setViewAsset] = React.useState<MediaAssetRow | null>(null);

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

  const openEditModal = (asset: MediaAssetRow) => {
    setSelectedId(asset.id);
    syncFormFromAsset(asset);
    setDetailModalOpen(true);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 450);
  };

  const uploadSingleFile = (file: File, replaceId?: string) => {
    const uploadId = `${Date.now()}-${file.name}`;
    setUploads((prev) => [
      ...prev,
      { id: uploadId, name: file.name, progress: 0, file },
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
        if (replaceId) {
          setDetailModalOpen(false);
          addToast({
            title: "Confirm client permission again for the new file.",
            tone: "info",
          });
        }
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
    body.append("folder", uploadFolder.trim() || "sephelia/gallery");
    if (replaceId) {
      body.append("replaceId", replaceId);
    }
    xhr.send(body);
  };

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    Array.from(fileList).forEach((file) => uploadSingleFile(file));
  };

  const handleSaveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;
    setSaving(true);
    try {
      const tags = tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const res = await updateMediaMetadataAction({
        id: selectedAsset.id,
        altText: { en: altEn, am: altAm, om: altOm },
        caption: caption || null,
        folder: folder.trim() || "sephelia/gallery",
        tags,
        focalX,
        focalY,
        ...(canApproveClient ? { clientApproved } : {}),
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        setDetailModalOpen(false);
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

  const folders = [
    ...new Set([...DEFAULT_FOLDERS, ...assets.map((a) => a.folder)]),
  ].sort();

  const filtered = assets.filter((asset) => {
    if (folderFilter !== "ALL" && asset.folder !== folderFilter) return false;
    if (filter === "IMAGE" && asset.type !== "IMAGE") return false;
    if (filter === "AWAITING" && asset.clientApproved) return false;
    if (filter === "APPROVED" && !asset.clientApproved) return false;
    if (filter === "VIDEO" && asset.type !== "VIDEO") return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      asset.publicId.toLowerCase().includes(q) ||
      asset.folder.toLowerCase().includes(q) ||
      asset.tags.some((tag) => tag.toLowerCase().includes(q)) ||
      (asset.caption ?? "").toLowerCase().includes(q) ||
      (asset.altText.en ?? "").toLowerCase().includes(q) ||
      (asset.altText.am ?? "").toLowerCase().includes(q) ||
      (asset.altText.om ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <RoleDashboardHeaderCard
        title={t("gallery.title", "Media Gallery")}
        roleBadge="Media Library"
        subtitle={t(
          "gallery.subtitle",
          "Upload photos and videos, manage multi-language alt text, focal points, and client permissions."
        )}
      />

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <p className="text-[11px] font-semibold tracking-[0.05em] text-[#64748B] uppercase dark:text-slate-400">
            Total Media
          </p>
          <p className="mt-2 text-3xl leading-none font-bold tracking-tight text-slate-900 dark:text-white">
            {assets.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <p className="text-[11px] font-semibold tracking-[0.05em] text-[#64748B] uppercase dark:text-slate-400">
            Client Approved
          </p>
          <p className="mt-2 text-3xl leading-none font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
            {approvedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <p className="text-[11px] font-semibold tracking-[0.05em] text-[#64748B] uppercase dark:text-slate-400">
            Awaiting Approval
          </p>
          <p className="text-royal-wine mt-2 text-3xl leading-none font-bold tracking-tight dark:text-rose-400">
            {awaitingCount}
          </p>
        </div>
      </div>

      {/* Search & Action Toolbar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search media by caption, folder, tag, or alt text..."
            aria-label="Search media"
            className="focus:border-royal-wine/40 h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-3 pl-9 text-sm text-slate-700 placeholder:text-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          />
        </div>

        <button
          type="button"
          onClick={() => setFilterOpen((v) => !v)}
          aria-expanded={filterOpen}
          className={cn(
            "inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors",
            filterOpen
              ? "border-royal-wine/25 bg-royal-wine/10 text-royal-wine dark:border-rose-400/30 dark:bg-rose-950/50 dark:text-rose-300"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
          )}
        >
          {filterOpen ? (
            <>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide Filter</span>
            </>
          ) : (
            <>
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Filter</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleRefresh}
          title="Refresh list"
          aria-label="Refresh media list"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <RefreshCw
            className={cn("h-4 w-4", refreshing && "animate-spin")}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={() => setShowUploadZone((v) => !v)}
          className="bg-royal-wine hover:bg-royal-wine-hover inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white shadow-xs transition-colors"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{showUploadZone ? "Close Uploader" : "Upload Media"}</span>
        </button>
      </div>

      {/* Collapsible Filter Panel */}
      {filterOpen && (
        <div className="grid grid-cols-1 items-end gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:grid-cols-3 dark:border-slate-700/80 dark:bg-slate-800">
          <div className="space-y-1.5">
            <label
              htmlFor="gallery-filter-select"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Media Filter
            </label>
            <select
              id="gallery-filter-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value as GalleryFilter)}
              className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="ALL">All Media ({assets.length})</option>
              <option value="APPROVED">
                Client Approved ({approvedCount})
              </option>
              <option value="AWAITING">
                Awaiting Approval ({awaitingCount})
              </option>
              <option value="IMAGE">Photos Only</option>
              <option value="VIDEO">Videos Only</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="gallery-folder-select"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Folder
            </label>
            <select
              id="gallery-folder-select"
              value={folderFilter}
              onChange={(e) => setFolderFilter(e.target.value)}
              className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="ALL">All Folders</option>
              {folders.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setFilter("ALL");
              setFolderFilter("ALL");
            }}
            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        </div>
      )}

      {/* Drag-and-Drop Multi-Upload Zone */}
      {showUploadZone && (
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
          className={cn(
            "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors",
            isDragging
              ? "border-wine bg-espresso/5"
              : "border-espresso/55 bg-ivory dark:border-slate-700 dark:bg-slate-800"
          )}
        >
          <UploadCloud className="text-wine mb-2 h-8 w-8" aria-hidden="true" />
          <p className="text-espresso text-sm font-semibold dark:text-white">
            Drag and drop photos or videos here, or select files
          </p>
          <p className="text-espresso/70 mt-1 text-xs dark:text-slate-400">
            JPG, PNG, WebP, AVIF (max 10 MB) · MP4, WebM (max 200 MB). EXIF GPS
            is stripped automatically.
          </p>
          <div className="mt-4 w-full max-w-xs text-left">
            <label
              htmlFor="upload-folder"
              className="text-espresso block text-xs font-semibold dark:text-slate-200"
            >
              Save in folder
            </label>
            <Input
              id="upload-folder"
              list="gallery-folders"
              maxLength={120}
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value)}
            />
            <datalist id="gallery-folders">
              {folders.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </div>
          <label className="bg-wine text-ivory hover:bg-espresso mt-4 inline-flex min-h-10 cursor-pointer items-center rounded-xl px-4 text-xs font-semibold transition-colors">
            <span>Select Files</span>
            <input
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.avif,.mp4,.webm"
              className="sr-only"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </label>

          {uploads.length > 0 && (
            <div className="mt-5 w-full max-w-md space-y-2 text-left">
              {uploads.map((u) => (
                <div
                  key={u.id}
                  className={cn(
                    "bg-ivory rounded-xl border p-3 dark:bg-slate-900",
                    u.error
                      ? "border-wine"
                      : "border-espresso/15 dark:border-slate-700"
                  )}
                >
                  <div className="text-espresso flex items-center justify-between text-xs font-medium dark:text-slate-200">
                    <span className="truncate">{u.name}</span>
                    <span>{u.error ? "Failed" : `${u.progress}%`}</span>
                  </div>
                  <div className="border-espresso/15 bg-espresso/10 mt-1.5 h-2 w-full overflow-hidden rounded-full border dark:bg-slate-700">
                    <div
                      className="bg-wine h-full transition-all"
                      style={{ width: `${u.progress}%` }}
                    />
                  </div>
                  {u.error && (
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p className="text-wine flex items-center gap-1.5 text-xs font-medium">
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{u.error}</span>
                      </p>
                      {u.file && (
                        <button
                          type="button"
                          onClick={() => {
                            const f = u.file;
                            setUploads((prev) =>
                              prev.filter((item) => item.id !== u.id)
                            );
                            if (f) uploadSingleFile(f);
                          }}
                          className="border-espresso/55 text-espresso hover:bg-espresso/5 inline-flex h-7 cursor-pointer items-center rounded-lg border bg-transparent px-2.5 text-[11px] font-semibold transition-colors"
                        >
                          Retry
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Blocked Delete Warning */}
      {deleteBlockedUsedIn && (
        <div
          role="alert"
          className="border-royal-wine/40 rounded-2xl border bg-rose-50/80 p-4 text-sm dark:border-rose-500/30 dark:bg-rose-950/30"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-royal-wine font-semibold dark:text-rose-300">
                Cannot delete: media asset is currently in use
              </p>
              <ul className="mt-2 list-disc pl-5 text-xs text-slate-700 dark:text-slate-300">
                {deleteBlockedUsedIn.map((loc, idx) => (
                  <li key={`${loc.kind}-${loc.id}-${idx}`}>
                    {loc.kind}: <strong>{loc.label}</strong>
                  </li>
                ))}
              </ul>
            </div>
            <Button
              variant="ghost"
              size="md"
              onClick={() => setDeleteBlockedUsedIn(null)}
            >
              Dismiss
            </Button>
          </div>
        </div>
      )}

      {/* Media Table Card */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No media assets found"
          description="Upload your first photo or video, or adjust your search and filters."
        />
      ) : (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left text-sm [&_th]:whitespace-nowrap">
              <thead className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold tracking-[0.04em] text-slate-500 uppercase dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Media</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5">Folder</th>
                  <th className="px-4 py-3.5">Alt Locales</th>
                  <th className="px-4 py-3.5">Client Permission</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
                {filtered.map((asset) => {
                  const fileName =
                    asset.caption ||
                    asset.publicId.split("/").pop() ||
                    "Untitled media";
                  const hasEn = Boolean(asset.altText.en?.trim());
                  const hasAm = Boolean(asset.altText.am?.trim());
                  const hasOm = Boolean(asset.altText.om?.trim());

                  return (
                    <tr
                      key={asset.id}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-700/30"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-900">
                            {asset.type === "VIDEO" ? (
                              <div className="flex h-full w-full items-center justify-center text-slate-500">
                                <Film className="h-5 w-5" aria-hidden="true" />
                              </div>
                            ) : (
                              <SephImage
                                src={asset.url}
                                alt={asset.altText.en || fileName}
                                fill
                                focalX={asset.focalX}
                                focalY={asset.focalY}
                                sizes="48px"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[240px] truncate font-semibold text-slate-900 dark:text-white">
                              {fileName}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {formatBytes(asset.size)}
                              {asset.width && asset.height
                                ? ` · ${asset.width}×${asset.height}`
                                : ""}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                          {asset.type}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        {asset.folder}
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          {(
                            [
                              { code: "EN", ok: hasEn },
                              { code: "AM", ok: hasAm },
                              { code: "OM", ok: hasOm },
                            ] as const
                          ).map((loc) => (
                            <span
                              key={loc.code}
                              className={cn(
                                "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                                loc.ok
                                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                  : "bg-slate-100 text-slate-400 dark:bg-slate-700 dark:text-slate-400"
                              )}
                            >
                              {loc.code}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        {asset.clientApproved ? (
                          <span className="bg-espresso text-ivory inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold">
                            <Check className="h-3 w-3" aria-hidden="true" />
                            <span>Granted</span>
                          </span>
                        ) : (
                          <span className="border-orange text-espresso inline-flex items-center gap-1.5 rounded-full border bg-transparent px-2.5 py-1 text-[11px] font-semibold">
                            <Clock
                              className="text-orange h-3 w-3"
                              aria-hidden="true"
                            />
                            <span>Pending</span>
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <RowActionMenu
                          label={`Actions for ${fileName}`}
                          items={[
                            {
                              label: t("common.view", "View"),
                              icon: "view",
                              onClick: () => setViewAsset(asset),
                              tone: "primary",
                            },
                            {
                              label: t("common.edit", "Edit"),
                              icon: "edit",
                              onClick: () => openEditModal(asset),
                              tone: "warning",
                            },
                            ...(canDelete
                              ? [
                                  {
                                    label: t("common.delete", "Delete"),
                                    icon: "delete",
                                    onClick: () => setDeleting(asset),
                                    tone: "danger",
                                  } satisfies RowActionItem,
                                ]
                              : []),
                          ]}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Media View / Preview Modal */}
      <Modal
        open={Boolean(viewAsset)}
        onClose={() => setViewAsset(null)}
        title={
          viewAsset
            ? viewAsset.url.split("/").pop() || "Media Preview"
            : "Media Preview"
        }
        closeLabel="Close"
        className="max-w-2xl"
      >
        {viewAsset && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950/95 dark:border-slate-700">
              {viewAsset.type === "VIDEO" ? (
                <video
                  src={viewAsset.url}
                  controls
                  className="max-h-[380px] w-full object-contain"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={viewAsset.url}
                  alt={viewAsset.altText.en || viewAsset.caption || "Media"}
                  className="max-h-[380px] w-full object-contain"
                />
              )}
            </div>

            <dl className="divide-y divide-slate-200/70 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-1 text-xs dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-900/50">
              <div className="flex items-center justify-between gap-4 py-2">
                <dt className="font-semibold text-slate-500 dark:text-slate-400">
                  Type &amp; Size
                </dt>
                <dd className="font-medium text-slate-900 dark:text-white">
                  {viewAsset.type} · {formatBytes(viewAsset.size)}
                  {viewAsset.width && viewAsset.height
                    ? ` · ${viewAsset.width}×${viewAsset.height}`
                    : ""}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2">
                <dt className="font-semibold text-slate-500 dark:text-slate-400">
                  Folder
                </dt>
                <dd className="font-mono text-slate-900 dark:text-white">
                  {viewAsset.folder || "sephelia/gallery"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2">
                <dt className="font-semibold text-slate-500 dark:text-slate-400">
                  Client Permission
                </dt>
                <dd className="font-semibold text-slate-900 dark:text-white">
                  {viewAsset.clientApproved ? "Granted" : "Pending"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-2">
                <dt className="font-semibold text-slate-500 dark:text-slate-400">
                  Alt (EN)
                </dt>
                <dd className="text-right text-slate-900 dark:text-white">
                  {viewAsset.altText.en || "—"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-2">
                <dt className="font-semibold text-slate-500 dark:text-slate-400">
                  Alt (አማርኛ)
                </dt>
                <dd className="text-right text-slate-900 dark:text-white">
                  {viewAsset.altText.am || "—"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-2">
                <dt className="font-semibold text-slate-500 dark:text-slate-400">
                  Alt (Afaan Oromoo)
                </dt>
                <dd className="text-right text-slate-900 dark:text-white">
                  {viewAsset.altText.om || "—"}
                </dd>
              </div>
              {viewAsset.caption && (
                <div className="flex items-start justify-between gap-4 py-2">
                  <dt className="font-semibold text-slate-500 dark:text-slate-400">
                    Caption
                  </dt>
                  <dd className="text-right text-slate-900 dark:text-white">
                    {viewAsset.caption}
                  </dd>
                </div>
              )}
            </dl>

            <div className="flex flex-wrap justify-end gap-2">
              <a
                href={viewAsset.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open Original</span>
              </a>
              <Button
                type="button"
                onClick={() => {
                  const target = viewAsset;
                  setViewAsset(null);
                  openEditModal(target);
                }}
              >
                <Pencil className="mr-1.5 h-3.5 w-3.5" />
                <span>{t("common.edit", "Edit")}</span>
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Media Details, Alt Text, Focal Point & Approval Modal */}
      <Modal
        open={detailModalOpen && Boolean(selectedAsset)}
        onClose={() => setDetailModalOpen(false)}
        title="Media Details & Focal Point"
        closeLabel="Close"
        className="max-w-2xl"
      >
        {selectedAsset && (
          <form onSubmit={handleSaveMetadata} className="space-y-4">
            {selectedAsset.type === "IMAGE" && (
              <div>
                <p className="text-dark-espresso mb-2 text-xs font-semibold">
                  Focal Point Picker ({Math.round(focalX * 100)}%,{" "}
                  {Math.round(focalY * 100)}%) — click image to adjust crop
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
                  className="border-warm-ivory-border relative aspect-[16/9] w-full cursor-crosshair overflow-hidden rounded-xl border"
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

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <FormField id="modal-alt-en" label="Alt text (English)">
                {(props) => (
                  <Input
                    {...props}
                    value={altEn}
                    onChange={(e) => setAltEn(e.target.value)}
                  />
                )}
              </FormField>

              <FormField id="modal-alt-am" label="Alt text (አማርኛ)">
                {(props) => (
                  <Input
                    {...props}
                    value={altAm}
                    onChange={(e) => setAltAm(e.target.value)}
                  />
                )}
              </FormField>

              <FormField id="modal-alt-om" label="Alt text (Afaan Oromoo)">
                {(props) => (
                  <Input
                    {...props}
                    value={altOm}
                    onChange={(e) => setAltOm(e.target.value)}
                  />
                )}
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <FormField id="modal-caption" label="Caption">
                {(props) => (
                  <Input
                    {...props}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                  />
                )}
              </FormField>

              <FormField id="modal-folder" label="Folder">
                {(props) => (
                  <Input
                    {...props}
                    value={folder}
                    onChange={(e) => setFolder(e.target.value)}
                  />
                )}
              </FormField>

              <FormField id="modal-tags" label="Tags">
                {(props) => (
                  <Input
                    {...props}
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="teklil, reception"
                  />
                )}
              </FormField>
            </div>

            <div className="border-warm-ivory-border flex flex-wrap items-center justify-between gap-3 border-t pt-3">
              <label className="flex items-start gap-2.5 text-xs">
                <input
                  type="checkbox"
                  checked={clientApproved}
                  disabled={!canApproveClient}
                  onChange={(e) => setClientApproved(e.target.checked)}
                  className="accent-royal-wine mt-0.5 h-4 w-4 rounded"
                />
                <span className="text-slate-700">
                  Client gave written permission to publish this media
                  {!canApproveClient &&
                    " (Portfolio Manager / Super Admin only)"}
                </span>
              </label>

              <label className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50">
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

            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDetailModalOpen(false)}
              >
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
