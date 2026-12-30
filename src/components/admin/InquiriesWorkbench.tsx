"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Calendar,
  Download,
  Filter,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import type { InquiryStatus, InquiryType } from "@/generated/prisma/client";
import {
  addInquiryNoteAction,
  assignInquiryAction,
  deleteInquiryAction,
  updateInquiryStatusAction,
} from "@/modules/inquiries/admin-actions";
import {
  DEFAULT_INQUIRY_FILTERS,
  INQUIRY_SORTS,
  INQUIRY_STATUSES,
  NO_VALUE,
  inquiryFilterQuery,
  type InquiryFilters,
  type InquirySort,
} from "@/modules/inquiries/filters";
import { getAllowedNextStatuses } from "@/modules/inquiries/workflow";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { RoleDashboardHeaderCard } from "./DashboardRolePrimitives";
import { EmptyState } from "./EmptyState";
import { RowActionMenu } from "./RowActionMenu";
import {
  INQUIRY_STATUS_LABELS,
  InquiryStatusBadge,
} from "./InquiryStatusBadge";
import { useToast } from "./ToastContext";
import { useAdminI18n } from "./AdminI18nContext";

export interface InquiryWorkbenchRow {
  id: string;
  type: InquiryType;
  fullName: string;
  email: string;
  phone: string;
  eventType: string | null;
  eventDate: string | null;
  preferredVenue: string | null;
  eventLocation: string | null;
  guestCountRange: string | null;
  budgetRange: string | null;
  status: InquiryStatus;
  assignedToId: string | null;
  assignedToName: string | null;
}

const STATUS_LABELS = INQUIRY_STATUS_LABELS;

const ALL_STATUSES = INQUIRY_STATUSES;

const SELECT_CLASSES =
  "border-espresso/55 bg-ivory text-espresso focus:ring-wine h-10 w-full cursor-pointer rounded-xl border px-3 text-xs font-medium focus:ring-2 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200";

function formatShortDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function InquiriesWorkbench({
  items,
  staff,
  statusCounts,
  totalAll,
  filters,
  eventTypes,
  exportHref,
  canUpdate,
  canAssign,
  canExport,
  canDelete = false,
}: {
  items: InquiryWorkbenchRow[];
  staff: Array<{ id: string; name: string }>;
  statusCounts: Record<InquiryStatus, number>;
  totalAll: number;
  filters: InquiryFilters;
  eventTypes: Array<{ value: string | null; count: number }>;
  exportHref: string;
  canUpdate: boolean;
  canAssign: boolean;
  canExport: boolean;
  canDelete?: boolean;
}) {
  const router = useRouter();
  const { addToast } = useToast();
  const { t } = useAdminI18n();

  const activeStatus = filters.status;
  const [search, setSearch] = React.useState(filters.q);
  const [filterOpen, setFilterOpen] = React.useState(
    Boolean(
      filters.eventType ||
      filters.assignedToId ||
      filters.dateFrom ||
      filters.dateTo ||
      filters.type !== "ALL"
    )
  );
  const [refreshing, setRefreshing] = React.useState(false);
  const [page, setPage] = React.useState(1);
  const pageSize = 20;
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedItems = items.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const scheduledEvents = React.useMemo(
    () =>
      items
        .filter(
          (i) =>
            (i.status === "CONFIRMED" ||
              i.status === "CONSULTATION_SCHEDULED") &&
            i.eventDate
        )
        .sort((a, b) => (a.eventDate ?? "").localeCompare(b.eventDate ?? "")),
    [items]
  );

  const confirmedDateCounts = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const i of items) {
      if (i.status === "CONFIRMED" && i.eventDate) {
        const day = i.eventDate.slice(0, 10);
        counts.set(day, (counts.get(day) ?? 0) + 1);
      }
    }
    return counts;
  }, [items]);

  const [selectedId, setSelectedId] = React.useState<string | null>(
    items[0]?.id ?? null
  );
  const [detailModalOpen, setDetailModalOpen] = React.useState(false);
  const [confirmDeleteInquiry, setConfirmDeleteInquiry] =
    React.useState<InquiryWorkbenchRow | null>(null);
  const [deletingInquiry, setDeletingInquiry] = React.useState(false);
  const selected =
    items.find((item) => item.id === selectedId) ?? items[0] ?? null;

  const [draftStatus, setDraftStatus] = React.useState<{
    id: string;
    base: InquiryStatus;
    value: InquiryStatus;
  } | null>(null);
  const nextStatus: InquiryStatus =
    selected &&
    draftStatus?.id === selected.id &&
    draftStatus.base === selected.status
      ? draftStatus.value
      : (selected?.status ?? "NEW");

  const [draftAssignee, setDraftAssignee] = React.useState<{
    id: string;
    base: string;
    value: string;
  } | null>(null);
  const assigneeId: string =
    selected &&
    draftAssignee?.id === selected.id &&
    draftAssignee.base === (selected.assignedToId ?? "")
      ? draftAssignee.value
      : (selected?.assignedToId ?? "");

  const [noteBody, setNoteBody] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const selectInquiry = (row: InquiryWorkbenchRow) => {
    setSelectedId(row.id);
    setDraftStatus(null);
    setDraftAssignee(null);
    setNoteBody("");
  };

  const navigateFilter = (next: Partial<InquiryFilters>) => {
    const merged = { ...filters, q: search.trim(), ...next };
    router.push(`/admin/inquiries${inquiryFilterQuery(merged)}`);
  };

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const messages: string[] = [];
      let hadError = false;

      if (nextStatus !== selected.status) {
        const res = await updateInquiryStatusAction({
          inquiryId: selected.id,
          toStatus: nextStatus,
        });
        if (!res.ok) hadError = true;
        messages.push(res.message);
      }

      if ((assigneeId || null) !== (selected.assignedToId || null)) {
        const res = await assignInquiryAction(selected.id, assigneeId || null);
        if (!res.ok) hadError = true;
        messages.push(res.message);
      }

      if (noteBody.trim()) {
        const res = await addInquiryNoteAction({
          inquiryId: selected.id,
          body: noteBody.trim(),
        });
        if (!res.ok) hadError = true;
        else setNoteBody("");
        messages.push(res.message);
      }

      if (messages.length === 0) {
        addToast({ title: "No changes to save.", tone: "info" });
        return;
      }

      addToast({
        title: messages.join(" "),
        tone: hadError ? "error" : "success",
      });
      router.refresh();
    } catch {
      addToast({ title: "Changes were not saved. Try again.", tone: "error" });
    } finally {
      setSaving(false);
    }
  };

  const statusOptionsForSelected: InquiryStatus[] = selected
    ? [selected.status, ...getAllowedNextStatuses(selected.status)]
    : ALL_STATUSES;

  const handleRefresh = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 450);
  };

  return (
    <div className="space-y-5">
      <RoleDashboardHeaderCard
        title={t("inq.title", "Inquiries & Consultations")}
        roleBadge={t("role.INQUIRY_MANAGER.short", "Inquiry Mgr")}
        subtitle={t(
          "inq.subtitle",
          "Track every consultation request from New to Completed, assign staff, and export reports."
        )}
      />

      {/* 3 Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <p className="text-[11px] font-semibold tracking-[0.05em] text-slate-500 uppercase dark:text-slate-400">
            {t("inq.kpi.total", "Total Inquiries")}
          </p>
          <p className="mt-2 text-3xl leading-none font-bold tracking-tight text-slate-900 dark:text-white">
            {totalAll}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <p className="text-[11px] font-semibold tracking-[0.05em] text-slate-500 uppercase dark:text-slate-400">
            {t("inq.kpi.new", "New Requests")}
          </p>
          <p className="text-royal-wine mt-2 text-3xl leading-none font-bold tracking-tight dark:text-rose-400">
            {statusCounts.NEW ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <p className="text-[11px] font-semibold tracking-[0.05em] text-slate-500 uppercase dark:text-slate-400">
            {t("inq.kpi.confirmed", "Confirmed Events")}
          </p>
          <p className="mt-2 text-3xl leading-none font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
            {statusCounts.CONFIRMED ?? 0}
          </p>
        </div>
      </div>

      {/* Search & Action Toolbar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          navigateFilter({ q: search });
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
            aria-label={t("inq.searchPlaceholder", "Search inquiries")}
            placeholder={t(
              "inq.searchPlaceholder",
              "Search name, phone, email, event, venue..."
            )}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="focus:border-wine/50 h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-3 pl-9 text-sm text-slate-700 placeholder:text-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          />
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="inquiries-sort"
            className="text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            {t("inq.sortBy", "Sort by")}
          </label>
          <select
            id="inquiries-sort"
            value={filters.sort}
            onChange={(e) =>
              navigateFilter({ sort: e.target.value as InquirySort })
            }
            className="h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {Object.entries(INQUIRY_SORTS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setFilterOpen((v) => !v)}
          aria-expanded={filterOpen}
          className={cn(
            "focus-visible:ring-wine inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none",
            filterOpen
              ? "border-wine/30 bg-wine/10 text-wine dark:border-rose-400/30 dark:bg-rose-950/50 dark:text-rose-300"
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
              <span>{t("inq.filter", "Filter")}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleRefresh}
          title="Refresh inquiries"
          aria-label="Refresh inquiries"
          className="border-espresso/55 bg-ivory text-espresso hover:bg-espresso/5 focus-visible:ring-wine inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition-colors focus-visible:ring-2 focus-visible:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <RefreshCw
            className={cn("h-4 w-4", refreshing && "animate-spin")}
            aria-hidden="true"
          />
        </button>

        {canExport && (
          <a
            href={exportHref}
            className="border-espresso bg-ivory text-espresso hover:bg-espresso/5 focus-visible:ring-wine inline-flex h-10 items-center gap-1.5 rounded-xl border px-4 text-xs font-semibold shadow-xs transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("inq.exportCsv", "Export CSV")}</span>
          </a>
        )}
      </form>

      {/* Collapsible Filter Panel */}
      {filterOpen && (
        <div className="border-espresso/12 bg-ivory grid grid-cols-1 items-end gap-4 rounded-2xl border p-4 shadow-xs sm:grid-cols-2 xl:grid-cols-4 dark:border-slate-700/80 dark:bg-slate-800">
          <div className="space-y-1.5">
            <label
              htmlFor="inquiries-filter-status"
              className="text-espresso block text-xs font-semibold dark:text-slate-300"
            >
              Status
            </label>
            <select
              id="inquiries-filter-status"
              value={activeStatus}
              onChange={(e) =>
                navigateFilter({
                  status: e.target.value as InquiryFilters["status"],
                })
              }
              className={SELECT_CLASSES}
            >
              <option value="ALL">All ({totalAll})</option>
              {ALL_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {STATUS_LABELS[st]} ({statusCounts[st] ?? 0})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="inquiries-filter-event"
              className="text-espresso block text-xs font-semibold dark:text-slate-300"
            >
              Event type
            </label>
            <select
              id="inquiries-filter-event"
              value={filters.eventType}
              onChange={(e) => navigateFilter({ eventType: e.target.value })}
              className={SELECT_CLASSES}
            >
              <option value="">All event types</option>
              {eventTypes.map(({ value, count }) => (
                <option key={value ?? NO_VALUE} value={value ?? NO_VALUE}>
                  {value ?? "Not given"} ({count})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="inquiries-filter-form"
              className="text-espresso block text-xs font-semibold dark:text-slate-300"
            >
              Form
            </label>
            <select
              id="inquiries-filter-form"
              value={filters.type}
              onChange={(e) =>
                navigateFilter({
                  type: e.target.value as InquiryFilters["type"],
                })
              }
              className={SELECT_CLASSES}
            >
              <option value="ALL">All forms</option>
              <option value="WEDDING">Wedding consultation</option>
              <option value="GENERAL">Contact form</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="inquiries-filter-staff"
              className="text-espresso block text-xs font-semibold dark:text-slate-300"
            >
              Assigned to
            </label>
            <select
              id="inquiries-filter-staff"
              value={filters.assignedToId}
              onChange={(e) => navigateFilter({ assignedToId: e.target.value })}
              className={SELECT_CLASSES}
            >
              <option value="">Everyone</option>
              <option value={NO_VALUE}>Unassigned</option>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="inquiries-filter-from"
              className="text-espresso block text-xs font-semibold dark:text-slate-300"
            >
              Received from
            </label>
            <input
              id="inquiries-filter-from"
              type="date"
              value={filters.dateFrom}
              onChange={(e) => navigateFilter({ dateFrom: e.target.value })}
              className={SELECT_CLASSES}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="inquiries-filter-to"
              className="text-espresso block text-xs font-semibold dark:text-slate-300"
            >
              Received until
            </label>
            <input
              id="inquiries-filter-to"
              type="date"
              value={filters.dateTo}
              onChange={(e) => navigateFilter({ dateTo: e.target.value })}
              className={SELECT_CLASSES}
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              navigateFilter(DEFAULT_INQUIRY_FILTERS);
            }}
            className="border-espresso/55 bg-ivory text-espresso hover:bg-espresso/5 focus-visible:ring-wine inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("inq.reset", "Reset Filters")}</span>
          </button>
        </div>
      )}

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => navigateFilter({ status: "ALL" })}
          className={cn(
            "focus-visible:ring-wine inline-flex min-h-9 cursor-pointer items-center rounded-xl border px-3.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none",
            activeStatus === "ALL"
              ? "border-wine bg-wine text-ivory shadow-xs"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          )}
        >
          {t("inq.all", "All")} {totalAll}
        </button>

        {ALL_STATUSES.map((st) => {
          const active = activeStatus === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => navigateFilter({ status: st })}
              className={cn(
                "focus-visible:ring-wine inline-flex min-h-9 cursor-pointer items-center rounded-xl border px-3.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none",
                active
                  ? "border-wine bg-wine text-ivory shadow-xs"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              )}
            >
              {STATUS_LABELS[st]} {statusCounts[st] ?? 0}
            </button>
          );
        })}
      </div>

      {/* Full-Width Inquiries Table */}
      {items.length === 0 ? (
        <EmptyState
          title="No inquiries match your filters"
          description="Submitted wedding and contact inquiries will appear here."
        />
      ) : (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left text-sm [&_th]:whitespace-nowrap">
              <thead className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold tracking-[0.04em] text-slate-500 uppercase dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">
                    {t("inq.col.client", "Client")}
                  </th>
                  <th className="px-4 py-3.5">{t("inq.col.event", "Event")}</th>
                  <th className="px-4 py-3.5">{t("inq.col.date", "Date")}</th>
                  <th className="px-4 py-3.5">
                    {t("inq.col.guests", "Guests")}
                  </th>
                  <th className="px-4 py-3.5">
                    {t("inq.col.status", "Status")}
                  </th>
                  <th className="px-4 py-3.5">
                    {t("inq.col.assigned", "Assigned")}
                  </th>
                  <th className="px-5 py-3.5 text-right">
                    {t("inq.col.actions", "Actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
                {pagedItems.map((item) => {
                  const isSelected = selected?.id === item.id;
                  const isUnread = item.status === "NEW";
                  const eventLabel =
                    item.eventType ||
                    (item.type === "WEDDING" ? "Wedding" : "General");
                  const initial = (
                    item.fullName?.trim()[0] || "C"
                  ).toUpperCase();
                  return (
                    <tr
                      key={item.id}
                      onClick={() => {
                        selectInquiry(item);
                        setDetailModalOpen(true);
                      }}
                      className={cn(
                        "cursor-pointer transition-colors",
                        isSelected && detailModalOpen
                          ? "bg-wine/5 dark:bg-rose-950/30"
                          : "bg-white hover:bg-slate-50/70 dark:bg-slate-800 dark:hover:bg-slate-700/30",
                        isUnread && "font-bold"
                      )}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="bg-wine/10 text-wine flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold dark:bg-rose-950/60 dark:text-rose-300">
                            {initial}
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <span
                                className={cn(
                                  "text-slate-900 dark:text-white",
                                  isUnread ? "font-bold" : "font-semibold"
                                )}
                              >
                                {item.fullName}
                              </span>
                              {isUnread && (
                                <span className="text-wine inline-flex items-center gap-1 text-[11px] font-bold">
                                  <span
                                    className="bg-wine h-2 w-2 rounded-full"
                                    aria-hidden="true"
                                  />
                                  <span>New</span>
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-normal text-slate-500 dark:text-slate-400">
                              {item.phone}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td
                        className={cn(
                          "px-4 py-3.5 text-slate-700 dark:text-slate-300",
                          isUnread && "font-bold text-slate-900"
                        )}
                      >
                        {eventLabel}
                      </td>
                      <td
                        className={cn(
                          "px-4 py-3.5 text-xs text-slate-600 dark:text-slate-400",
                          isUnread && "font-bold text-slate-900"
                        )}
                      >
                        {formatShortDate(item.eventDate)}
                      </td>
                      <td
                        className={cn(
                          "px-4 py-3.5 text-xs text-slate-600 dark:text-slate-400",
                          isUnread && "font-bold text-slate-900"
                        )}
                      >
                        {item.guestCountRange || "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        <InquiryStatusBadge status={item.status} />
                      </td>
                      <td
                        className={cn(
                          "px-4 py-3.5 text-xs text-slate-600 dark:text-slate-400",
                          isUnread && "font-bold text-slate-900"
                        )}
                      >
                        {item.assignedToName ??
                          t("inq.unassigned", "Unassigned")}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <RowActionMenu
                          label={`Actions for ${item.fullName}`}
                          items={[
                            {
                              label: t(
                                "inq.action.quickManage",
                                "View & Quick Manage"
                              ),
                              icon: "view",
                              onClick: () => {
                                selectInquiry(item);
                                setDetailModalOpen(true);
                              },
                              tone: "primary",
                            },
                            {
                              label: t(
                                "inq.action.fullDetails",
                                "Full Details & Reply"
                              ),
                              icon: "edit",
                              href: `/admin/inquiries/${item.id}`,
                              tone: "warning",
                            },
                            ...(canDelete
                              ? [
                                  {
                                    label: t("action.delete", "Delete"),
                                    icon: "delete" as const,
                                    onClick: () =>
                                      setConfirmDeleteInquiry(item),
                                    tone: "danger" as const,
                                  },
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

      {/* Quick Inquiry Details Modal */}
      {detailModalOpen && selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inquiry-modal-title"
          onClick={() => setDetailModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-800"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="inquiry-modal-title"
                  className="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                >
                  {selected.fullName}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {selected.eventType ||
                    (selected.type === "WEDDING" ? "Wedding" : "General")}{" "}
                  · {formatShortDate(selected.eventDate)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-sm sm:grid-cols-2 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-200">
              <div>
                <dt className="text-[11px] font-semibold text-slate-500 uppercase">
                  Phone
                </dt>
                <dd className="font-semibold text-slate-900 dark:text-white">
                  {selected.phone}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold text-slate-500 uppercase">
                  Email
                </dt>
                <dd className="truncate font-semibold text-slate-900 dark:text-white">
                  {selected.email}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold text-slate-500 uppercase">
                  Venue / Location
                </dt>
                <dd>
                  {selected.preferredVenue || selected.eventLocation || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold text-slate-500 uppercase">
                  Budget
                </dt>
                <dd>{selected.budgetRange || "—"}</dd>
              </div>
            </dl>

            <form
              onSubmit={async (e) => {
                await handleSaveChanges(e);
                setDetailModalOpen(false);
              }}
              className="mt-5 space-y-4"
            >
              <div>
                <label
                  htmlFor="inspector-status"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Status
                </label>
                <Select
                  id="inspector-status"
                  value={nextStatus}
                  disabled={!canUpdate}
                  onChange={(e) =>
                    setDraftStatus({
                      id: selected.id,
                      base: selected.status,
                      value: e.target.value as InquiryStatus,
                    })
                  }
                >
                  {statusOptionsForSelected.map((st) => (
                    <option key={st} value={st}>
                      {STATUS_LABELS[st]}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label
                  htmlFor="inspector-assignee"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Assigned to
                </label>
                <Select
                  id="inspector-assignee"
                  value={assigneeId}
                  disabled={!canAssign}
                  onChange={(e) =>
                    setDraftAssignee({
                      id: selected.id,
                      base: selected.assignedToId ?? "",
                      value: e.target.value,
                    })
                  }
                >
                  <option value="">Unassigned</option>
                  {selected.assignedToId &&
                    !staff.some((s) => s.id === selected.assignedToId) && (
                      <option value={selected.assignedToId}>
                        {selected.assignedToName}
                      </option>
                    )}
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label
                  htmlFor="inspector-notes"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Internal notes
                </label>
                <Textarea
                  id="inspector-notes"
                  rows={3}
                  value={noteBody}
                  disabled={!canUpdate}
                  onChange={(e) => setNoteBody(e.target.value)}
                  placeholder="Add an internal follow-up note..."
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <Link
                  href={`/admin/inquiries/${selected.id}`}
                  className="text-wine text-xs font-semibold hover:underline"
                >
                  Open Full Details, Reply &amp; History →
                </Link>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailModalOpen(false)}
                    className="h-9 cursor-pointer rounded-lg border border-slate-200 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={saving || (!canUpdate && !canAssign)}
                    className="rounded-lg"
                  >
                    {saving ? "Saving..." : "Save changes"}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-espresso/70 text-xs">
            Page {safePage} of {totalPages} ({items.length} inquiries)
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="border-espresso/20 bg-ivory text-espresso hover:bg-espresso/5 h-8 cursor-pointer rounded-lg border px-3 text-xs font-semibold disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="border-espresso/20 bg-ivory text-espresso hover:bg-espresso/5 h-8 cursor-pointer rounded-lg border px-3 text-xs font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {scheduledEvents.length > 0 && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="text-gold h-4 w-4" aria-hidden="true" />
              <h2 className="text-espresso text-sm font-bold dark:text-white">
                Consultation &amp; Booking Calendar
              </h2>
            </div>
            <span className="text-espresso/70 text-xs">
              {scheduledEvents.length} scheduled
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {scheduledEvents.slice(0, 9).map((ev) => {
              const dayKey = ev.eventDate ? ev.eventDate.slice(0, 10) : "";
              const hasConflict =
                ev.status === "CONFIRMED" &&
                (confirmedDateCounts.get(dayKey) ?? 0) > 1;
              return (
                <Link
                  key={ev.id}
                  href={`/admin/inquiries/${ev.id}`}
                  className={cn(
                    "border-espresso/12 bg-ivory hover:border-wine/40 flex flex-col justify-between gap-2 rounded-xl border p-3.5 transition-colors",
                    hasConflict && "border-l-orange border-l-4"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-espresso truncate text-sm font-semibold">
                        {ev.fullName}
                      </p>
                      <p className="text-espresso/70 text-xs">
                        {formatShortDate(ev.eventDate)} ·{" "}
                        {ev.preferredVenue || ev.eventLocation || "Venue TBD"}
                      </p>
                    </div>
                    <InquiryStatusBadge status={ev.status} />
                  </div>
                  {hasConflict && (
                    <p className="text-orange inline-flex items-center gap-1 text-[11px] font-semibold">
                      <AlertTriangle
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Multiple confirmed bookings on this date</span>
                    </p>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Delete Inquiry Confirmation Modal */}
      {confirmDeleteInquiry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          onClick={() => !deletingInquiry && setConfirmDeleteInquiry(null)}
        >
          <div
            className="border-espresso/15 bg-ivory w-full max-w-md rounded-2xl border p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-espresso text-lg font-bold">Delete Inquiry</h2>
            <p className="text-espresso/75 mt-1.5 text-sm">
              Are you sure you want to delete the inquiry from{" "}
              <span className="font-semibold">
                {confirmDeleteInquiry.fullName}
              </span>
              ?
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deletingInquiry}
                onClick={() => setConfirmDeleteInquiry(null)}
                className="border-espresso/25 text-espresso hover:bg-espresso/5 h-9 cursor-pointer rounded-xl border px-4 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingInquiry}
                onClick={async () => {
                  setDeletingInquiry(true);
                  try {
                    const res = await deleteInquiryAction(
                      confirmDeleteInquiry.id
                    );
                    if (!res.ok) {
                      addToast(
                        res.message ?? "Could not delete inquiry.",
                        "error"
                      );
                      return;
                    }
                    addToast(res.message ?? "Inquiry deleted.", "success");
                    setConfirmDeleteInquiry(null);
                    router.refresh();
                  } catch {
                    addToast("Could not delete inquiry.", "error");
                  } finally {
                    setDeletingInquiry(false);
                  }
                }}
                className="h-9 cursor-pointer rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
              >
                {deletingInquiry ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
