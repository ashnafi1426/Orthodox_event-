"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Filter,
  ImagePlus,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Upload,
  X,
} from "lucide-react";
import {
  saveInvitationTemplateAction,
  toggleInvitationTemplateActiveAction,
} from "@/modules/invitations/admin-actions";
import { cn } from "@/lib/cn";

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export interface AdminTemplateRow {
  id: string;
  slug: string;
  title: string;
  categoryTitle: string;
  supportedLocales: string[];
  isActive: boolean;
  order: number;
  ordersCount: number;
}

export function InvitationTemplatesTable({
  templates,
  categories = [],
  canEdit,
}: {
  templates: AdminTemplateRow[];
  categories?: Array<{ id: string; title: string }>;
  canEdit: boolean;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<
    "ALL" | "ACTIVE" | "INACTIVE"
  >("ALL");
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const [openMenuId, setOpenMenuId] = React.useState<string | null>(null);

  const [uploadOpen, setUploadOpen] = React.useState(false);
  const uploadFileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [uploadFile, setUploadFile] = React.useState<File | null>(null);
  const [uploadPreviewUrl, setUploadPreviewUrl] = React.useState<string | null>(
    null
  );
  const [dragActive, setDragActive] = React.useState(false);
  const [titleEn, setTitleEn] = React.useState("");
  const [titleAm, setTitleAm] = React.useState("");
  const [titleOm, setTitleOm] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [categoryId, setCategoryId] = React.useState(categories[0]?.id ?? "");
  const [styleTagsText, setStyleTagsText] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);
  const [uploading, setUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);

  React.useEffect(() => {
    return () => {
      if (uploadPreviewUrl) URL.revokeObjectURL(uploadPreviewUrl);
    };
  }, [uploadPreviewUrl]);

  const selectFile = (file: File | null) => {
    if (uploadPreviewUrl) URL.revokeObjectURL(uploadPreviewUrl);
    setUploadFile(file);
    setUploadPreviewUrl(file ? URL.createObjectURL(file) : null);
    setUploadError(null);
  };

  const resetUploadModal = () => {
    selectFile(null);
    setTitleEn("");
    setTitleAm("");
    setTitleOm("");
    setSlug("");
    setCategoryId(categories[0]?.id ?? "");
    setStyleTagsText("");
    setIsActive(true);
    setUploadError(null);
    setUploadOpen(false);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      setUploadError("Please choose a template image to upload.");
      return;
    }
    if (!categoryId) {
      setUploadError("Please select a category.");
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      const fd = new FormData();
      fd.append("file", uploadFile);
      fd.append("folder", "sephelia/invitations");
      const uploadRes = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: fd,
      });
      const uploadJson = (await uploadRes.json()) as {
        asset?: { url: string };
        media?: { url: string };
        error?: string;
      };
      const uploadedUrl = uploadJson.asset?.url ?? uploadJson.media?.url;
      if (!uploadRes.ok || !uploadedUrl) {
        setUploadError(uploadJson.error ?? "Image upload failed.");
        setUploading(false);
        return;
      }

      const finalSlug = slug.trim() || slugify(titleEn);
      const saveRes = await saveInvitationTemplateAction({
        categoryId,
        slug: finalSlug,
        previewImage: uploadedUrl,
        supportedLocales: ["en", "am", "om"],
        styleTags: styleTagsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        layoutConfig: {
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
        },
        isActive,
        order: templates.length + 1,
        translations: {
          en: { title: titleEn.trim(), description: "" },
          am: { title: titleAm.trim(), description: "" },
          om: { title: titleOm.trim(), description: "" },
        },
      });

      if (!saveRes.ok) {
        setUploadError(saveRes.message);
        setUploading(false);
        return;
      }

      setUploading(false);
      resetUploadModal();
      router.refresh();
    } catch {
      setUploadError("Upload failed. Please try again.");
      setUploading(false);
    }
  };

  React.useEffect(() => {
    if (!openMenuId) return;
    const close = () => setOpenMenuId(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [openMenuId]);

  const handleToggle = async (tpl: AdminTemplateRow) => {
    setBusyId(tpl.id);
    setOpenMenuId(null);
    setActionError(null);
    try {
      await toggleInvitationTemplateActiveAction(tpl.id, !tpl.isActive);
      router.refresh();
    } catch {
      setActionError(`"${tpl.title}" was not changed. Please try again.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 450);
  };

  const filtered = templates.filter((tpl) => {
    if (statusFilter === "ACTIVE" && !tpl.isActive) return false;
    if (statusFilter === "INACTIVE" && tpl.isActive) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      tpl.title.toLowerCase().includes(q) ||
      tpl.slug.toLowerCase().includes(q) ||
      tpl.categoryTitle.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      {actionError && (
        <p role="alert" className="text-wine text-sm font-medium">
          {actionError}
        </p>
      )}
      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="text-espresso/70 pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates by title, category, or slug..."
            aria-label="Search invitation templates"
            className="border-espresso/20 bg-ivory text-espresso placeholder:text-espresso/70 focus:border-wine focus:ring-wine h-10 w-full rounded-xl border pr-3 pl-9 text-sm focus:ring-1 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          />
        </div>

        <button
          type="button"
          onClick={() => setFilterOpen((v) => !v)}
          aria-expanded={filterOpen}
          className={cn(
            "focus-visible:outline-wine inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
            filterOpen
              ? "border-wine/30 bg-wine/10 text-wine dark:border-rose-400/30 dark:bg-rose-950/50 dark:text-rose-300"
              : "border-espresso/20 bg-ivory text-espresso hover:bg-espresso/5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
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
          title="Refresh templates"
          aria-label="Refresh templates"
          className="border-espresso/20 bg-ivory text-espresso hover:bg-espresso/5 focus-visible:outline-wine inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <RefreshCw
            className={cn("h-4 w-4", refreshing && "animate-spin")}
            aria-hidden="true"
          />
        </button>

        {canEdit && (
          <>
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="border-espresso/20 bg-ivory text-espresso hover:bg-espresso/5 focus-visible:outline-wine inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Upload Template</span>
            </button>
            <Link
              href="/admin/invitations/templates/new"
              className="bg-wine text-ivory hover:bg-wine/90 focus-visible:outline-wine inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New Template</span>
            </Link>
          </>
        )}
      </div>

      {/* Collapsible Filter Panel */}
      {filterOpen && (
        <div className="border-espresso/12 bg-ivory grid grid-cols-1 items-end gap-4 rounded-2xl border p-4 shadow-xs sm:grid-cols-2 dark:border-slate-700/80 dark:bg-slate-800">
          <div className="space-y-1.5">
            <label
              htmlFor="templates-filter-status"
              className="text-espresso/80 block text-xs font-semibold dark:text-slate-300"
            >
              Status
            </label>
            <select
              id="templates-filter-status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "ALL" | "ACTIVE" | "INACTIVE")
              }
              className="border-espresso/20 bg-ivory text-espresso focus:border-wine h-10 w-full cursor-pointer rounded-xl border px-3 text-xs font-medium focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatusFilter("ALL");
            }}
            className="border-espresso/20 bg-ivory text-espresso hover:bg-espresso/5 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        </div>
      )}

      {/* Templates Table Card */}
      <section className="border-espresso/12 bg-ivory overflow-hidden rounded-2xl border shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-espresso/12 bg-espresso/[0.03] text-espresso/65 border-b text-[11px] font-semibold tracking-[0.04em] uppercase dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Template</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Orders</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-espresso/10 divide-y dark:divide-slate-700/70">
              {filtered.map((tpl) => (
                <tr
                  key={tpl.id}
                  className="hover:bg-espresso/[0.03] transition-colors dark:hover:bg-slate-700/30"
                >
                  <td className="px-5 py-3.5">
                    <Link
                      href={`/admin/invitations/templates/${tpl.id}`}
                      className="text-espresso font-semibold hover:underline dark:text-white"
                    >
                      {tpl.title}
                    </Link>
                    <p className="text-espresso/65 text-xs dark:text-slate-400">
                      /{tpl.slug}
                    </p>
                  </td>
                  <td className="text-espresso/80 px-4 py-3.5 dark:text-slate-300">
                    {tpl.categoryTitle}
                  </td>
                  <td className="text-espresso px-4 py-3.5 font-medium tabular-nums dark:text-slate-200">
                    {tpl.ordersCount}
                  </td>
                  <td className="px-4 py-3.5">
                    {tpl.isActive ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        <span>Active</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                        <span>Inactive</span>
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="relative inline-flex items-center gap-1.5">
                      {canEdit && (
                        <>
                          <Link
                            href={`/admin/invitations/templates/${tpl.id}`}
                            className="border-espresso/20 bg-ivory text-espresso hover:bg-espresso/5 inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <Pencil
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Edit</span>
                          </Link>
                          <button
                            type="button"
                            disabled={busyId === tpl.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId((cur) =>
                                cur === tpl.id ? null : tpl.id
                              );
                            }}
                            aria-label={`More actions for ${tpl.title}`}
                            aria-expanded={openMenuId === tpl.id}
                            className="text-espresso/70 hover:bg-espresso/5 hover:text-espresso inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors dark:text-slate-300 dark:hover:bg-slate-700"
                          >
                            <MoreHorizontal
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          </button>
                          {openMenuId === tpl.id && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="border-espresso/15 bg-ivory absolute top-9 right-0 z-20 min-w-[140px] rounded-xl border p-1 text-left shadow-lg dark:border-slate-700 dark:bg-slate-900"
                            >
                              <button
                                type="button"
                                disabled={busyId === tpl.id}
                                onClick={() => handleToggle(tpl)}
                                className="text-espresso hover:bg-espresso/5 flex w-full cursor-pointer items-center rounded-lg px-3 py-1.5 text-xs font-medium transition-colors dark:text-slate-200 dark:hover:bg-slate-800"
                              >
                                {tpl.isActive ? "Deactivate" : "Activate"}
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No invitation templates match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quick Upload Template Modal */}
      {uploadOpen && (
        <div
          className="bg-espresso/60 fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="upload-template-modal-title"
        >
          <div className="border-espresso/15 bg-ivory max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="upload-template-modal-title"
                  className="text-espresso text-lg font-bold"
                >
                  Upload Invitation Template
                </h2>
                <p className="text-espresso/70 mt-0.5 text-xs">
                  Upload template artwork, assign a category, and publish to the
                  gallery.
                </p>
              </div>
              <button
                type="button"
                onClick={resetUploadModal}
                aria-label="Close modal"
                className="text-espresso/60 hover:text-espresso cursor-pointer rounded-lg p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="mt-5 space-y-4">
              {uploadError && (
                <div className="border-wine bg-wine/5 text-wine rounded-xl border px-3.5 py-2.5 text-xs font-medium">
                  {uploadError}
                </div>
              )}

              {/* Drag & Drop Image Picker */}
              <div
                onClick={() => uploadFileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f && f.type.startsWith("image/")) {
                    selectFile(f);
                  }
                }}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-5 text-center transition-colors",
                  dragActive
                    ? "border-wine bg-espresso/5"
                    : "border-espresso/30 bg-ivory hover:border-wine/60"
                )}
              >
                <input
                  ref={uploadFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    selectFile(e.target.files?.[0] ?? null);
                    e.target.value = "";
                  }}
                />
                {uploadPreviewUrl ? (
                  <div className="border-espresso/15 relative h-36 w-28 overflow-hidden rounded-lg border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={uploadPreviewUrl}
                      alt="Selected template preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <ImagePlus
                    className="text-espresso/45 h-8 w-8"
                    aria-hidden="true"
                  />
                )}

                <div className="space-y-1.5">
                  <p className="text-espresso text-xs font-medium">
                    {uploadFile
                      ? uploadFile.name
                      : "Drag and drop template image here, or browse"}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      uploadFileInputRef.current?.click();
                    }}
                    className="bg-wine text-ivory hover:bg-wine/90 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uploadFile ? "Change Image" : "Choose File"}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="upload-tpl-category"
                    className="text-espresso mb-1 block text-xs font-semibold"
                  >
                    Category *
                  </label>
                  <select
                    id="upload-tpl-category"
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="border-espresso/55 bg-ivory text-espresso focus:ring-wine h-10 w-full cursor-pointer rounded-xl border px-3 text-sm focus:ring-2 focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="upload-tpl-slug"
                    className="text-espresso mb-1 block text-xs font-semibold"
                  >
                    URL Slug *
                  </label>
                  <input
                    id="upload-tpl-slug"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="royal-ivory-teklil"
                    className="border-espresso/55 bg-ivory text-espresso focus:ring-wine h-10 w-full rounded-xl border px-3 font-mono text-xs focus:ring-2 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="upload-tpl-title-en"
                  className="text-espresso mb-1 block text-xs font-semibold"
                >
                  Title (English) *
                </label>
                <input
                  id="upload-tpl-title-en"
                  required
                  value={titleEn}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTitleEn(val);
                    // Follow the title until the slug is changed by hand.
                    if (slug === slugify(titleEn)) setSlug(slugify(val));
                  }}
                  placeholder="Teklil Royal Ivory Suite"
                  className="border-espresso/55 bg-ivory text-espresso focus:ring-wine h-10 w-full rounded-xl border px-3 text-sm focus:ring-2 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="upload-tpl-title-am"
                    className="text-espresso mb-1 block text-xs font-semibold"
                  >
                    Amharic (AM)
                  </label>
                  <input
                    id="upload-tpl-title-am"
                    lang="am"
                    value={titleAm}
                    onChange={(e) => setTitleAm(e.target.value)}
                    className="border-espresso/55 bg-ivory text-espresso focus:ring-wine h-10 w-full rounded-xl border px-3 text-sm focus:ring-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="upload-tpl-title-om"
                    className="text-espresso mb-1 block text-xs font-semibold"
                  >
                    Oromo (OM)
                  </label>
                  <input
                    id="upload-tpl-title-om"
                    lang="om"
                    value={titleOm}
                    onChange={(e) => setTitleOm(e.target.value)}
                    className="border-espresso/55 bg-ivory text-espresso focus:ring-wine h-10 w-full rounded-xl border px-3 text-sm focus:ring-2 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="upload-tpl-styles"
                  className="text-espresso mb-1 block text-xs font-semibold"
                >
                  Design Style Tags (comma-separated)
                </label>
                <input
                  id="upload-tpl-styles"
                  value={styleTagsText}
                  onChange={(e) => setStyleTagsText(e.target.value)}
                  placeholder="Classic, Editorial, Gold"
                  className="border-espresso/55 bg-ivory text-espresso focus:ring-wine h-10 w-full rounded-xl border px-3 text-sm focus:ring-2 focus:outline-none"
                />
              </div>

              <label className="text-espresso flex cursor-pointer items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="accent-wine h-4 w-4 rounded"
                />
                <span>Active (visible on public gallery)</span>
              </label>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={resetUploadModal}
                  className="border-espresso/55 text-espresso hover:bg-espresso/5 h-10 cursor-pointer rounded-xl border px-4 text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="bg-wine text-ivory hover:bg-wine/90 h-10 cursor-pointer rounded-xl px-5 text-xs font-semibold transition-colors disabled:opacity-60"
                >
                  {uploading ? "Uploading..." : "Upload & Save Template"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
