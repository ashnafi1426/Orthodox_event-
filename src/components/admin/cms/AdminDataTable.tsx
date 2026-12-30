"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  Filter,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Pagination } from "@/components/ui/Pagination";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EmptyState } from "@/components/admin/EmptyState";
import {
  RowActionMenu,
  type RowActionItem,
} from "@/components/admin/RowActionMenu";
import { useAdminI18n } from "@/components/admin/AdminI18nContext";
import { cn } from "@/lib/cn";

export type DataTableCell =
  | string
  | {
      badge: string;
      variant?: "wine" | "gold" | "neutral";
    };

export interface DataTableColumn {
  key: string;
  label: string;
}

export interface DataTableRow {
  id: string;
  cells: Record<string, DataTableCell>;
  editHref?: string;
  previewHref?: string | null;
  viewSummary?: {
    title: string;
    subtitle?: string;
    fields: Array<{ label: string; value: string }>;
    publicUrl?: string | null;
  };
  /** Set to false to hide the delete button for this row. */
  canDelete?: boolean;
}

/** Extra filter or sort list. `options[0]` is the default and stays out of the URL. */
export interface DataTableFilter {
  key: string;
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
}

export interface AdminDataTableProps {
  basePath: string;
  rows: DataTableRow[];
  columns: DataTableColumn[];
  total: number;
  page: number;
  pageSize: number;
  q: string;
  statusFilter?: string;
  statusOptions?: Array<{ value: string; label: string }>;
  filters?: DataTableFilter[];
  emptyTitle: string;
  emptyDescription: string;
  createHref?: string;
  createLabel?: string;
  onCreateClick?: () => void;
  onDelete?: (id: string) => Promise<void>;
}

function renderStatusBadge(
  label: string,
  t: (key: string, fallback?: string) => string,
  fallbackVariant?: "wine" | "gold" | "neutral"
) {
  const upper = label.trim().toUpperCase();
  if (upper === "PUBLISHED" || upper === "APPROVED") {
    return (
      <span className="bg-espresso text-ivory inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
        {upper === "PUBLISHED"
          ? t("common.published", "Published")
          : t("table.approved", "Approved")}
      </span>
    );
  }
  if (upper === "DRAFT" || upper === "PENDING") {
    return (
      <span className="border-espresso/55 text-espresso inline-flex items-center rounded-full border bg-transparent px-2.5 py-0.5 text-[11px] font-semibold">
        {upper === "DRAFT"
          ? t("common.draft", "Draft")
          : t("table.pending", "Pending")}
      </span>
    );
  }
  if (upper === "SCHEDULED") {
    return (
      <span className="bg-gold text-espresso inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
        {t("table.scheduled", "Scheduled")}
      </span>
    );
  }
  if (upper === "ARCHIVED") {
    return (
      <span className="bg-espresso/15 text-espresso/80 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
        {t("table.archived", "Archived")}
      </span>
    );
  }
  return <Badge variant={fallbackVariant ?? "neutral"}>{label}</Badge>;
}

export function AdminDataTable({
  basePath,
  rows,
  columns,
  total,
  page,
  pageSize,
  q,
  statusFilter = "ALL",
  statusOptions,
  filters = [],
  emptyTitle,
  emptyDescription,
  createHref,
  createLabel,
  onCreateClick,
  onDelete,
}: AdminDataTableProps) {
  const router = useRouter();
  const { t } = useAdminI18n();
  const [searchText, setSearchText] = React.useState(q);
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const [confirmId, setConfirmId] = React.useState<string | null>(null);
  const [viewRow, setViewRow] = React.useState<DataTableRow | null>(null);
  const [busy, setBusy] = React.useState(false);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const pushQuery = (next: {
    q?: string;
    status?: string;
    page?: number;
    filter?: Record<string, string>;
  }) => {
    const sp = new URLSearchParams();
    const nextQ = next.q !== undefined ? next.q : searchText;
    const nextStatus = next.status !== undefined ? next.status : statusFilter;
    const nextPage = next.page !== undefined ? next.page : 1;

    if (nextQ.trim()) sp.set("q", nextQ.trim());
    if (nextStatus && nextStatus !== "ALL") sp.set("status", nextStatus);
    for (const filter of filters) {
      const value = next.filter?.[filter.key] ?? filter.value;
      if (value !== filter.options[0]?.value) sp.set(filter.key, value);
    }
    if (nextPage > 1) sp.set("page", String(nextPage));

    const qs = sp.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 450);
  };

  const handleResetFilters = () => {
    setSearchText("");
    router.push(basePath);
  };

  return (
    <div className="space-y-4">
      {/* Search & Action Toolbar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          pushQuery({ q: searchText, page: 1 });
        }}
        className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800"
      >
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label={t("common.search", "Search records")}
            placeholder={t(
              "table.searchPlaceholder",
              "Search by title or slug..."
            )}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="focus:border-royal-wine/40 h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-3 pl-9 text-sm text-slate-700 placeholder:text-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          />
        </div>

        {statusOptions && (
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
                <span>{t("common.hideFilter", "Hide Filter")}</span>
              </>
            ) : (
              <>
                <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("common.filter", "Filter")}</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={handleRefresh}
          title="Refresh list"
          aria-label="Refresh list"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <RefreshCw
            className={cn("h-4 w-4", refreshing && "animate-spin")}
            aria-hidden="true"
          />
        </button>

        {createLabel &&
          (onCreateClick ? (
            <button
              type="button"
              onClick={onCreateClick}
              className="bg-royal-wine hover:bg-royal-wine-hover inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white shadow-xs transition-colors"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{createLabel}</span>
            </button>
          ) : createHref ? (
            <Link
              href={createHref}
              className="bg-royal-wine hover:bg-royal-wine-hover inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white shadow-xs transition-colors"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{createLabel}</span>
            </Link>
          ) : null)}
      </form>

      {/* Collapsible Filter Panel */}
      {filterOpen && statusOptions && (
        <div className="grid grid-cols-1 items-end gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-3 dark:border-slate-700/80 dark:bg-slate-800">
          <div className="space-y-1.5">
            <label
              htmlFor="table-filter-status"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              {t("common.status", "Status")}
            </label>
            <select
              id="table-filter-status"
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => pushQuery({ status: e.target.value, page: 1 })}
              className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {filters.map((filter) => (
            <div key={filter.key} className="space-y-1.5">
              <label
                htmlFor={`table-filter-${filter.key}`}
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                {filter.label}
              </label>
              <select
                id={`table-filter-${filter.key}`}
                value={filter.value}
                onChange={(e) =>
                  pushQuery({
                    filter: { [filter.key]: e.target.value },
                    page: 1,
                  })
                }
                className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {filter.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          ))}

          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("common.resetFilters", "Reset Filters")}</span>
          </button>
        </div>
      )}

      {/* Table Card */}
      {rows.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <section className="border-warm-ivory-border bg-warm-ivory-card overflow-hidden rounded-2xl border shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left text-sm [&_th]:whitespace-nowrap">
              <thead className="border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso-muted border-b text-[11px] font-semibold tracking-[0.04em] uppercase dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
                <tr>
                  {columns.map((col) => (
                    <th key={col.key} className="px-5 py-3.5">
                      {col.label}
                    </th>
                  ))}
                  <th className="px-5 py-3.5 text-right">
                    {t("common.actions", "Actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-warm-ivory-border/60 divide-y dark:divide-slate-700/70">
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="bg-white transition-colors hover:bg-slate-50/70 dark:bg-slate-800 dark:hover:bg-slate-700/30"
                  >
                    {columns.map((col, idx) => {
                      const cell = row.cells[col.key];
                      return (
                        <td
                          key={col.key}
                          className={cn(
                            "px-5 py-3.5",
                            idx === 0
                              ? "text-espresso font-semibold dark:text-white"
                              : "text-espresso/75 dark:text-slate-300"
                          )}
                        >
                          {typeof cell === "object" && cell !== null
                            ? renderStatusBadge(cell.badge, t, cell.variant)
                            : (cell ?? "—")}
                        </td>
                      );
                    })}
                    <td className="px-5 py-3.5 text-right">
                      <RowActionMenu
                        label="Row actions"
                        items={[
                          ...(row.viewSummary
                            ? [
                                {
                                  label: t("common.view", "View"),
                                  icon: "view",
                                  onClick: () => setViewRow(row),
                                  tone: "primary",
                                } satisfies RowActionItem,
                              ]
                            : row.previewHref
                              ? [
                                  {
                                    label: t("common.view", "View"),
                                    icon: "view",
                                    href: row.previewHref,
                                    target: "_blank",
                                    tone: "primary",
                                  } satisfies RowActionItem,
                                ]
                              : []),
                          ...(row.editHref
                            ? [
                                {
                                  label: t("common.edit", "Edit"),
                                  icon: "edit",
                                  href: row.editHref,
                                  tone: "warning",
                                } satisfies RowActionItem,
                              ]
                            : []),
                          ...(onDelete
                            ? [
                                {
                                  label: t("common.delete", "Delete"),
                                  icon: "delete",
                                  onClick: () => setConfirmId(row.id),
                                  tone: "danger",
                                  disabled: row.canDelete === false,
                                } satisfies RowActionItem,
                              ]
                            : []),
                        ]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          Total: {total}
        </span>
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={(nextPage) => pushQuery({ page: nextPage })}
          previousLabel="Previous"
          nextLabel="Next"
        />
      </div>

      <ConfirmDialog
        open={Boolean(confirmId)}
        onClose={() => setConfirmId(null)}
        onConfirm={async () => {
          if (!confirmId || !onDelete) return;
          setBusy(true);
          try {
            await onDelete(confirmId);
            setConfirmId(null);
            router.refresh();
          } finally {
            setBusy(false);
          }
        }}
        busy={busy}
        title="Confirm Delete"
        description="Are you sure you want to delete this item?"
        confirmLabel="Delete"
      />

      {viewRow?.viewSummary && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="table-view-modal-title"
          onClick={() => setViewRow(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-800"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="table-view-modal-title"
                  className="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                >
                  {viewRow.viewSummary.title}
                </h2>
                {viewRow.viewSummary.subtitle && (
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {viewRow.viewSummary.subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setViewRow(null)}
                aria-label="Close"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="mt-4 divide-y divide-slate-200/70 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-1 text-sm dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-900/50">
              {viewRow.viewSummary.fields.map((field) => (
                <div
                  key={field.label}
                  className="flex items-start justify-between gap-4 py-2.5"
                >
                  <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {field.label}
                  </dt>
                  <dd className="text-right text-xs font-medium text-slate-900 dark:text-white">
                    {field.value || "—"}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              {viewRow.viewSummary.publicUrl && (
                <a
                  href={viewRow.viewSummary.publicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{t("shell.viewLiveSite", "Open Live Page")}</span>
                </a>
              )}
              {viewRow.editHref && (
                <Link
                  href={viewRow.editHref}
                  onClick={() => setViewRow(null)}
                  className="bg-royal-wine hover:bg-royal-wine-hover inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white shadow-xs transition-colors"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>{t("common.edit", "Edit")}</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
