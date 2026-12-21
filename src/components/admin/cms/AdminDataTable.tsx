"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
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
  emptyTitle: string;
  emptyDescription: string;
  onDelete?: (id: string) => Promise<void>;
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
  emptyTitle,
  emptyDescription,
  onDelete,
}: AdminDataTableProps) {
  const router = useRouter();
  const [searchText, setSearchText] = React.useState(q);
  const [confirmId, setConfirmId] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const pushQuery = (next: { q?: string; status?: string; page?: number }) => {
    const sp = new URLSearchParams();
    const nextQ = next.q !== undefined ? next.q : searchText;
    const nextStatus = next.status !== undefined ? next.status : statusFilter;
    const nextPage = next.page !== undefined ? next.page : 1;

    if (nextQ.trim()) sp.set("q", nextQ.trim());
    if (nextStatus && nextStatus !== "ALL") sp.set("status", nextStatus);
    if (nextPage > 1) sp.set("page", String(nextPage));

    const qs = sp.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          pushQuery({ q: searchText, page: 1 });
        }}
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex flex-1 gap-2 sm:max-w-md">
          <Input
            aria-label="Search records"
            placeholder="Search..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <Button type="submit" variant="secondary" className="rounded-lg">
            Search
          </Button>
        </div>

        {statusOptions && (
          <div className="flex flex-wrap items-center gap-2">
            {statusOptions.map((opt) => {
              const active = statusFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => pushQuery({ status: opt.value, page: 1 })}
                  className={cn(
                    "inline-flex min-h-9 cursor-pointer items-center rounded-full px-3.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-royal-wine text-warm-ivory"
                      : "border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso hover:bg-warm-ivory-muted border"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
            <Select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => pushQuery({ status: e.target.value, page: 1 })}
              className="sr-only"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>
        )}
      </form>

      {rows.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="border-warm-ivory-border bg-warm-ivory-soft overflow-x-auto rounded-xl border">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-warm-ivory-border text-dark-espresso-muted border-b text-xs uppercase">
                {columns.map((col) => (
                  <th key={col.key} className="px-5 py-3.5 font-medium">
                    {col.label}
                  </th>
                ))}
                <th className="px-5 py-3.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-warm-ivory-border divide-y">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-warm-ivory-muted/40">
                  {columns.map((col) => {
                    const cell = row.cells[col.key];
                    return (
                      <td
                        key={col.key}
                        className="text-dark-espresso px-5 py-3.5"
                      >
                        {typeof cell === "object" && cell !== null ? (
                          <Badge variant={cell.variant ?? "neutral"}>
                            {cell.badge}
                          </Badge>
                        ) : (
                          (cell ?? "—")
                        )}
                      </td>
                    );
                  })}
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      {row.previewHref && (
                        <Link
                          href={row.previewHref}
                          target="_blank"
                          className="text-royal-wine inline-flex min-h-9 items-center px-2 text-xs font-medium hover:underline"
                        >
                          Preview
                        </Link>
                      )}
                      {row.editHref && (
                        <Link
                          href={row.editHref}
                          className="border-warm-ivory-border text-dark-espresso hover:bg-warm-ivory-muted inline-flex min-h-9 items-center rounded-lg border px-3 text-xs font-medium"
                        >
                          Edit
                        </Link>
                      )}
                      {onDelete && (
                        <Button
                          variant="ghost"
                          onClick={() => setConfirmId(row.id)}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between">
        <Badge variant="neutral">Total: {total}</Badge>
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
