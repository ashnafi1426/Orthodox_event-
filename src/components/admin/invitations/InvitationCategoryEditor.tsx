"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, GripVertical, RefreshCw, Search, X } from "lucide-react";
import { RowActionMenu } from "@/components/admin/RowActionMenu";
import type { AppLocale } from "@/modules/i18n/routing";
import {
  deleteInvitationCategoryAction,
  saveInvitationCategoryAction,
} from "@/modules/invitations/admin-actions";
import { cn } from "@/lib/cn";

export interface AdminCategoryItem {
  id: string;
  slug: string;
  order: number;
  translations: Record<AppLocale, { title: string; description: string }>;
}

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function emptyCategory(nextOrder: number): AdminCategoryItem {
  return {
    id: "",
    slug: "",
    order: nextOrder,
    translations: {
      en: { title: "", description: "" },
      am: { title: "", description: "" },
      om: { title: "", description: "" },
    },
  };
}

export function InvitationCategoryEditor({
  categories,
  canDelete = true,
}: {
  categories: AdminCategoryItem[];
  canDelete?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isNewOpen = searchParams.get("new") === "1";
  const nextOrder = React.useMemo(
    () => categories.reduce((max, c) => Math.max(max, c.order), 0) + 1,
    [categories]
  );

  const [search, setSearch] = React.useState("");
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [translationFilter, setTranslationFilter] = React.useState<
    "ALL" | "COMPLETE" | "MISSING"
  >("ALL");
  const [refreshing, setRefreshing] = React.useState(false);
  const [viewCategory, setViewCategory] =
    React.useState<AdminCategoryItem | null>(null);
  const [confirmDeleteCategory, setConfirmDeleteCategory] =
    React.useState<AdminCategoryItem | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [editing, setEditing] = React.useState<AdminCategoryItem | null>(null);
  const [newDraft, setNewDraft] = React.useState<AdminCategoryItem>(() =>
    emptyCategory(nextOrder)
  );
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const activeItem = editing ?? (isNewOpen ? newDraft : null);
  const updateActiveItem = (
    updater:
      | AdminCategoryItem
      | ((prev: AdminCategoryItem | null) => AdminCategoryItem | null)
  ) => {
    if (editing) {
      setEditing((prev) =>
        typeof updater === "function" ? updater(prev) : updater
      );
    } else {
      setNewDraft((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        return next ?? emptyCategory(nextOrder);
      });
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 450);
  };

  const closeModal = () => {
    setEditing(null);
    setNewDraft(emptyCategory(nextOrder));
    if (isNewOpen) {
      router.replace("/admin/invitations?tab=categories", { scroll: false });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await saveInvitationCategoryAction({
        id: activeItem.id || undefined,
        slug:
          activeItem.slug.trim() || slugify(activeItem.translations.en.title),
        order: Number(activeItem.order) || 0,
        translations: activeItem.translations,
      });
      setFeedback({ ok: res.ok, message: res.message });
      if (res.ok) {
        closeModal();
        router.refresh();
      }
    } catch {
      setFeedback({ ok: false, message: "The category was not saved." });
    } finally {
      setSaving(false);
    }
  };

  const handleMoveOrder = async (cat: AdminCategoryItem, delta: -1 | 1) => {
    const nextOrder = Math.max(1, cat.order + delta);
    const res = await saveInvitationCategoryAction({
      id: cat.id,
      slug: cat.slug,
      order: nextOrder,
      translations: cat.translations,
    });
    setFeedback({ ok: res.ok, message: res.message });
    router.refresh();
  };

  const filtered = [...categories]
    .sort((a, b) => a.order - b.order)
    .filter((cat) => {
      const hasAll =
        Boolean(cat.translations.en.title.trim()) &&
        Boolean(cat.translations.am.title.trim()) &&
        Boolean(cat.translations.om.title.trim());
      if (translationFilter === "COMPLETE" && !hasAll) return false;
      if (translationFilter === "MISSING" && hasAll) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        cat.slug.toLowerCase().includes(q) ||
        cat.translations.en.title.toLowerCase().includes(q) ||
        cat.translations.am.title.toLowerCase().includes(q) ||
        cat.translations.om.title.toLowerCase().includes(q)
      );
    });

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          role="status"
          className={cn(
            "rounded-xl border px-4 py-3 text-sm font-medium",
            feedback.ok
              ? "border-espresso/20 bg-ivory text-espresso"
              : "border-wine bg-wine/5 text-wine"
          )}
        >
          {feedback.message}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 p-4 dark:border-slate-700">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search
              className="text-espresso/60 pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              aria-label="Search invitation categories"
              className="border-espresso/20 bg-ivory text-espresso placeholder:text-espresso/65 focus:border-wine focus:ring-wine h-10 w-full rounded-xl border pr-3 pl-9 text-sm focus:ring-1 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterOpen((v) => !v)}
              aria-expanded={filterOpen}
              className={cn(
                "focus-visible:outline-wine inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                filterOpen
                  ? "border-wine/30 bg-wine/10 text-wine"
                  : "border-espresso/20 bg-ivory text-espresso hover:bg-espresso/5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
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
              title="Refresh categories"
              aria-label="Refresh categories"
              className="border-espresso/20 bg-ivory text-espresso hover:bg-espresso/5 focus-visible:outline-wine inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <RefreshCw
                className={cn("h-4 w-4", refreshing && "animate-spin")}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Collapsible Filter Row */}
        {filterOpen && (
          <div className="border-espresso/12 bg-espresso/[0.02] flex flex-wrap items-center gap-3 border-b px-4 py-3">
            <label
              htmlFor="category-translation-filter"
              className="text-espresso/75 text-xs font-semibold"
            >
              Translations:
            </label>
            <select
              id="category-translation-filter"
              value={translationFilter}
              onChange={(e) =>
                setTranslationFilter(
                  e.target.value as "ALL" | "COMPLETE" | "MISSING"
                )
              }
              className="border-espresso/20 bg-ivory text-espresso focus:border-wine h-9 cursor-pointer rounded-lg border px-3 text-xs font-medium focus:outline-none"
            >
              <option value="ALL">All Categories</option>
              <option value="COMPLETE">Complete (EN / AM / OM)</option>
              <option value="MISSING">Missing Translation</option>
            </select>
            {(search || translationFilter !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setTranslationFilter("ALL");
                }}
                className="text-wine cursor-pointer text-xs font-semibold hover:underline"
              >
                Reset
              </button>
            )}
          </div>
        )}

        {/* Categories Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left text-sm [&_th]:whitespace-nowrap">
            <thead className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold tracking-[0.04em] text-slate-500 uppercase dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Order</th>
                <th className="px-4 py-3.5">Slug</th>
                <th className="px-4 py-3.5">English (EN)</th>
                <th className="px-4 py-3.5">Amharic (AM)</th>
                <th className="px-4 py-3.5">Oromo (OM)</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-espresso/10 divide-y dark:divide-slate-700/70">
              {filtered.map((cat) => (
                <tr
                  key={cat.id}
                  className="hover:bg-espresso/[0.03] transition-colors dark:hover:bg-slate-700/30"
                >
                  <td className="px-5 py-3.5">
                    <div className="inline-flex items-center gap-2">
                      <GripVertical
                        className="text-espresso/35 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="bg-espresso/8 text-espresso/85 inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums">
                        #{cat.order}
                      </span>
                    </div>
                  </td>
                  <td className="text-espresso/75 px-4 py-3.5 font-mono text-xs">
                    /{cat.slug}
                  </td>
                  <td className="text-espresso px-4 py-3.5 font-medium dark:text-white">
                    {cat.translations.en.title || "—"}
                  </td>
                  <td
                    lang="am"
                    className="text-espresso/85 px-4 py-3.5 dark:text-slate-200"
                  >
                    {cat.translations.am.title || "—"}
                  </td>
                  <td
                    lang="om"
                    className="text-espresso/85 px-4 py-3.5 dark:text-slate-200"
                  >
                    {cat.translations.om.title || "—"}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <RowActionMenu
                      label={`Actions for ${cat.translations.en.title || cat.slug}`}
                      items={[
                        {
                          label: "View",
                          icon: "view",
                          onClick: () => setViewCategory(cat),
                        },
                        {
                          label: "Edit",
                          icon: "edit",
                          onClick: () => setEditing(cat),
                          tone: "warning",
                        },
                        {
                          label: "Move Up",
                          icon: "up",
                          onClick: () => handleMoveOrder(cat, -1),
                        },
                        {
                          label: "Move Down",
                          icon: "down",
                          onClick: () => handleMoveOrder(cat, 1),
                        },
                        ...(canDelete
                          ? [
                              {
                                label: "Delete",
                                icon: "delete" as const,
                                onClick: () => setConfirmDeleteCategory(cat),
                                tone: "danger" as const,
                              },
                            ]
                          : []),
                      ]}
                    />
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="text-espresso/70 px-5 py-8 text-center text-sm"
                  >
                    No categories match your search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Create / Edit Category Modal */}
      {activeItem && (
        <div
          className="bg-espresso/60 fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="category-modal-title"
        >
          <div className="border-espresso/15 bg-ivory w-full max-w-lg rounded-2xl border p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="category-modal-title"
                  className="text-espresso text-lg font-bold"
                >
                  {activeItem.id ? "Edit Category" : "New Invitation Category"}
                </h2>
                <p className="text-espresso/70 mt-0.5 text-xs">
                  Set the URL slug, display order, and multilingual labels.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="text-espresso/60 hover:text-espresso cursor-pointer rounded-lg p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="cat-slug"
                    className="text-espresso mb-1 block text-xs font-semibold"
                  >
                    URL Slug *
                  </label>
                  <input
                    id="cat-slug"
                    required
                    value={activeItem.slug}
                    onChange={(e) =>
                      updateActiveItem({
                        ...activeItem,
                        slug: e.target.value,
                      })
                    }
                    placeholder="orthodox-wedding-teklil"
                    className="border-espresso/55 bg-ivory text-espresso focus:ring-wine h-10 w-full rounded-xl border px-3 font-mono text-xs focus:ring-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cat-order"
                    className="text-espresso mb-1 block text-xs font-semibold"
                  >
                    Order
                  </label>
                  <input
                    id="cat-order"
                    type="number"
                    min={0}
                    value={activeItem.order}
                    onChange={(e) =>
                      updateActiveItem({
                        ...activeItem,
                        order: Number(e.target.value),
                      })
                    }
                    className="border-espresso/55 bg-ivory text-espresso focus:ring-wine h-10 w-full rounded-xl border px-3 text-sm tabular-nums focus:ring-2 focus:outline-none"
                  />
                </div>
              </div>

              {(
                [
                  { loc: "en", label: "English (EN) *", required: true },
                  { loc: "am", label: "Amharic (AM)", required: false },
                  { loc: "om", label: "Oromo (OM)", required: false },
                ] as const
              ).map(({ loc, label, required }) => (
                <div key={loc}>
                  <label
                    htmlFor={`cat-title-${loc}`}
                    className="text-espresso mb-1 block text-xs font-semibold"
                  >
                    {label}
                  </label>
                  <input
                    id={`cat-title-${loc}`}
                    lang={loc}
                    required={required}
                    value={activeItem.translations[loc].title}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateActiveItem((prev) => {
                        if (!prev) return prev;
                        const nextSlug =
                          loc === "en" &&
                          !prev.id &&
                          prev.slug === slugify(prev.translations.en.title)
                            ? slugify(val)
                            : prev.slug;
                        return {
                          ...prev,
                          slug: nextSlug,
                          translations: {
                            ...prev.translations,
                            [loc]: { ...prev.translations[loc], title: val },
                          },
                        };
                      });
                    }}
                    className="border-espresso/55 bg-ivory text-espresso focus:ring-wine h-10 w-full rounded-xl border px-3 text-sm focus:ring-2 focus:outline-none"
                  />
                </div>
              ))}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="border-espresso/55 text-espresso hover:bg-espresso/5 h-10 cursor-pointer rounded-xl border px-4 text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-wine text-ivory hover:bg-wine/90 h-10 cursor-pointer rounded-xl px-5 text-xs font-semibold transition-colors disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Category Details Modal */}
      {viewCategory && (
        <div
          className="bg-espresso/60 fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-category-modal-title"
          onClick={() => setViewCategory(null)}
        >
          <div
            className="border-espresso/15 bg-ivory max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="view-category-modal-title"
                  className="text-espresso text-lg font-bold"
                >
                  {viewCategory.translations.en.title || viewCategory.slug}
                </h2>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-espresso/65 font-mono text-xs">
                    /{viewCategory.slug}
                  </span>
                  <span className="bg-espresso/8 text-espresso/85 rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums">
                    #{viewCategory.order}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewCategory(null)}
                aria-label="Close"
                className="text-espresso/60 hover:text-espresso cursor-pointer rounded-lg p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {(
                [
                  { loc: "en", label: "English (EN)" },
                  { loc: "am", label: "Amharic (አማርኛ)" },
                  { loc: "om", label: "Afaan Oromoo (OM)" },
                ] as const
              ).map(({ loc, label }) => {
                const entry = viewCategory.translations[loc];
                return (
                  <div
                    key={loc}
                    lang={loc}
                    className="border-espresso/12 rounded-xl border bg-white p-3.5"
                  >
                    <p className="text-espresso/55 text-[11px] font-semibold uppercase">
                      {label}
                    </p>
                    <p className="text-espresso mt-1 text-sm font-semibold">
                      {entry.title || "—"}
                    </p>
                    {entry.description && (
                      <p className="text-espresso/75 mt-1 text-xs">
                        {entry.description}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setViewCategory(null)}
                className="border-espresso/25 text-espresso hover:bg-espresso/5 h-9 cursor-pointer rounded-xl border px-4 text-xs font-semibold transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = viewCategory;
                  setViewCategory(null);
                  setEditing(target);
                }}
                className="bg-wine text-ivory hover:bg-wine/90 h-9 cursor-pointer rounded-xl px-4 text-xs font-semibold transition-colors"
              >
                Edit Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Category Confirmation Modal */}
      {confirmDeleteCategory && (
        <div
          className="bg-espresso/60 fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => !deleting && setConfirmDeleteCategory(null)}
        >
          <div
            className="border-espresso/15 bg-ivory w-full max-w-md rounded-2xl border p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-espresso text-lg font-bold">Delete Category</h2>
            <p className="text-espresso/75 mt-1.5 text-sm">
              Are you sure you want to delete{" "}
              <span className="font-semibold">
                {confirmDeleteCategory.translations.en.title ||
                  confirmDeleteCategory.slug}
              </span>
              ? Categories with active templates cannot be deleted until those
              templates are removed.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDeleteCategory(null)}
                className="border-espresso/25 text-espresso hover:bg-espresso/5 h-9 cursor-pointer rounded-xl border px-4 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={async () => {
                  setDeleting(true);
                  setFeedback(null);
                  try {
                    const res = await deleteInvitationCategoryAction(
                      confirmDeleteCategory.id
                    );
                    setFeedback({ ok: res.ok, message: res.message });
                    if (res.ok) {
                      setConfirmDeleteCategory(null);
                      router.refresh();
                    }
                  } catch {
                    setFeedback({
                      ok: false,
                      message: "Could not delete category.",
                    });
                  } finally {
                    setDeleting(false);
                  }
                }}
                className="h-9 cursor-pointer rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
