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
  Trash2,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Pagination } from "@/components/ui/Pagination";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EmptyState } from "@/components/admin/EmptyState";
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
  fallbackVariant?: "wine" | "gold" | "neutral"
) {
  const upper = label.trim().toUpperCase();
  if (upper === "PUBLISHED" || upper === "APPROVED") {
    return (
      <span className="bg-espresso text-ivory inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
        {upper === "PUBLISHED" ? "Published" : "Approved"}
      </span>
    );
  }
  if (upper === "DRAFT" || upper === "PENDING") {
    return (
      <span className="border-espresso/55 text-espresso inline-flex items-center rounded-full border bg-transparent px-2.5 py-0.5 text-[11px] font-semibold">
        {upper === "DRAFT" ? "Draft" : "Pending"}
      </span>
    );
  }
  if (upper === "SCHEDULED") {
    return (
      <span className="bg-gold text-espresso inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
        Scheduled
      </span>
    );
  }
  if (upper === "ARCHIVED") {
    return (
      <span className="bg-espresso/15 text-espresso/80 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
        Archived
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
  const [searchText, setSearchText] = React.useState(q);
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const [confirmId, setConfirmId] = React.useState<string | null>(null);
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
            aria-label="Search records"
            placeholder="Search by title or slug..."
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
                <span>Hide Filter</span>
              </>
            ) : (
              <>
                <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Filter</span>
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
              Status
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
            <span>Reset Filters</span>
          </button>
        </div>
      )}

      {/* Table Card */}
      {rows.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <section className="border-espresso/12 bg-ivory overflow-hidden rounded-2xl border shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-espresso text-ivory text-[11px] font-semibold tracking-[0.04em] uppercase">
                <tr>
                  {columns.map((col) => (
                    <th key={col.key} className="px-5 py-3.5">
                      {col.label}
                    </th>
                  ))}
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-espresso/10 divide-y dark:divide-slate-700/70">
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="bg-ivory hover:bg-espresso/5 transition-colors dark:bg-slate-800 dark:hover:bg-slate-700/30"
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
                            ? renderStatusBadge(cell.badge, cell.variant)
                            : (cell ?? "—")}
                        </td>
                      );
                    })}
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {row.previewHref && (
                          <Link
                            href={row.previewHref}
                            target="_blank"
                            title="Preview"
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-700"
                          >
                            <ExternalLink
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span className="hidden sm:inline">Preview</span>
                          </Link>
                        )}
                        {row.editHref && (
                          <Link
                            href={row.editHref}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <Pencil
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Edit</span>
                          </Link>
                        )}
                        {onDelete && row.canDelete !== false && (
                          <button
                            type="button"
                            onClick={() => setConfirmId(row.id)}
                            title="Delete"
                            aria-label="Delete"
                            className="text-royal-wine inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-rose-200/80 bg-rose-50/70 transition-colors hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300"
                          >
                            <Trash2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </button>
                        )}
                      </div>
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
    </div>
  );
}
