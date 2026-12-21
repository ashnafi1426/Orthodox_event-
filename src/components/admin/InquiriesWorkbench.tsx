"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { InquiryStatus, InquiryType } from "@/generated/prisma/client";
import {
  addInquiryNoteAction,
  assignInquiryAction,
  updateInquiryStatusAction,
} from "@/modules/inquiries/admin-actions";
import { getAllowedNextStatuses } from "@/modules/inquiries/workflow";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { EmptyState } from "./EmptyState";
import { useToast } from "./ToastContext";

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

const STATUS_LABELS: Record<InquiryStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  CONSULTATION_SCHEDULED: "Consultation Scheduled",
  PROPOSAL_SENT: "Proposal Sent",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const ALL_STATUSES: InquiryStatus[] = [
  "NEW",
  "CONTACTED",
  "CONSULTATION_SCHEDULED",
  "PROPOSAL_SENT",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
];

function formatShortDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
}

export function InquiriesWorkbench({
  items,
  staff,
  statusCounts,
  totalAll,
  activeStatus,
  searchQuery,
  exportHref,
  canExport,
}: {
  items: InquiryWorkbenchRow[];
  staff: Array<{ id: string; name: string }>;
  statusCounts: Record<InquiryStatus, number>;
  totalAll: number;
  activeStatus: string;
  searchQuery: string;
  exportHref: string;
  canExport: boolean;
}) {
  const router = useRouter();
  const { addToast } = useToast();

  const [search, setSearch] = React.useState(searchQuery);
  const [selectedId, setSelectedId] = React.useState<string | null>(
    items[0]?.id ?? null
  );
  const selected =
    items.find((item) => item.id === selectedId) ?? items[0] ?? null;

  const [nextStatus, setNextStatus] = React.useState<InquiryStatus>(
    selected?.status ?? "NEW"
  );
  const [assigneeId, setAssigneeId] = React.useState<string>(
    selected?.assignedToId ?? ""
  );
  const [noteBody, setNoteBody] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const selectInquiry = (row: InquiryWorkbenchRow) => {
    setSelectedId(row.id);
    setNextStatus(row.status);
    setAssigneeId(row.assignedToId ?? "");
    setNoteBody("");
  };

  const navigateFilter = (next: { status?: string; q?: string }) => {
    const sp = new URLSearchParams();
    const st = next.status !== undefined ? next.status : activeStatus;
    const q = next.q !== undefined ? next.q : search;
    if (st && st !== "ALL") sp.set("status", st);
    if (q.trim()) sp.set("q", q.trim());
    const qs = sp.toString();
    router.push(qs ? `/admin/inquiries?${qs}` : "/admin/inquiries");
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
    } finally {
      setSaving(false);
    }
  };

  const statusOptionsForSelected: InquiryStatus[] = selected
    ? [selected.status, ...getAllowedNextStatuses(selected.status)]
    : ALL_STATUSES;

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl">
            Inquiries
          </h1>
          <p className="text-dark-espresso-muted mt-1 text-sm">
            Track every request from New to Completed
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              navigateFilter({ q: search });
            }}
          >
            <Input
              aria-label="Search inquiries"
              placeholder="Search name, phone, email"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-60 sm:w-64"
            />
          </form>
          {canExport && (
            <a
              href={exportHref}
              className={buttonClasses({
                variant: "primary",
                className: "rounded-lg",
              })}
            >
              Export CSV
            </a>
          )}
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => navigateFilter({ status: "ALL" })}
          className={cn(
            "inline-flex min-h-9 cursor-pointer items-center rounded-full px-4 text-xs font-medium transition-colors",
            activeStatus === "ALL"
              ? "bg-royal-wine text-warm-ivory"
              : "border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso hover:bg-warm-ivory-muted border"
          )}
        >
          All {totalAll}
        </button>

        {ALL_STATUSES.map((st) => {
          const active = activeStatus === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => navigateFilter({ status: st })}
              className={cn(
                "inline-flex min-h-9 cursor-pointer items-center rounded-full px-4 text-xs font-medium transition-colors",
                active
                  ? "bg-royal-wine text-warm-ivory"
                  : "border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso hover:bg-warm-ivory-muted border"
              )}
            >
              {STATUS_LABELS[st]} {statusCounts[st] ?? 0}
            </button>
          );
        })}
      </div>

      {/* 2-Column Main Layout: Inquiries Table + Sticky Inspector */}
      {items.length === 0 ? (
        <EmptyState
          title="No inquiries match your filters"
          description="Submitted wedding and contact inquiries will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left: Table */}
          <div className="border-warm-ivory-border bg-warm-ivory-soft overflow-x-auto rounded-xl border lg:col-span-8">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-warm-ivory-border text-dark-espresso-muted border-b text-xs">
                  <th className="px-5 py-3.5 font-medium">Client</th>
                  <th className="px-4 py-3.5 font-medium">Event</th>
                  <th className="px-4 py-3.5 font-medium">Date</th>
                  <th className="px-4 py-3.5 font-medium">Guests</th>
                  <th className="px-4 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium">Assigned</th>
                </tr>
              </thead>
              <tbody className="divide-warm-ivory-border divide-y">
                {items.map((item) => {
                  const isSelected = selected?.id === item.id;
                  const eventLabel =
                    item.eventType ||
                    (item.type === "WEDDING" ? "Wedding" : "General");
                  return (
                    <tr
                      key={item.id}
                      onClick={() => selectInquiry(item)}
                      className={cn(
                        "cursor-pointer transition-colors",
                        isSelected
                          ? "bg-royal-wine-tint/50"
                          : "hover:bg-warm-ivory-muted/50"
                      )}
                    >
                      <td className="text-dark-espresso px-5 py-4 font-medium">
                        {item.fullName}
                      </td>
                      <td className="text-dark-espresso px-4 py-4">
                        {eventLabel}
                      </td>
                      <td className="text-dark-espresso-muted px-4 py-4">
                        {formatShortDate(item.eventDate)}
                      </td>
                      <td className="text-dark-espresso-muted px-4 py-4">
                        {item.guestCountRange || "—"}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-3 py-0.5 text-xs font-medium",
                            item.status === "NEW"
                              ? "bg-royal-wine text-warm-ivory"
                              : "bg-warm-ivory-muted text-dark-espresso"
                          )}
                        >
                          {STATUS_LABELS[item.status]}
                        </span>
                      </td>
                      <td className="text-dark-espresso-muted px-5 py-4">
                        {item.assignedToName ?? "Unassigned"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Right: Sticky Inquiry Details Inspector */}
          {selected && (
            <aside className="border-warm-ivory-border bg-warm-ivory-soft rounded-xl border p-6 lg:sticky lg:top-20 lg:col-span-4">
              <h2 className="text-dark-espresso font-serif text-2xl font-medium">
                Inquiry details
              </h2>
              <p className="text-dark-espresso-muted mt-0.5 text-xs">
                {selected.fullName} ·{" "}
                {selected.eventType ||
                  (selected.type === "WEDDING" ? "Wedding" : "General")}
              </p>

              <dl className="text-dark-espresso mt-4 space-y-2 text-sm">
                <div>
                  <dt className="text-dark-espresso-muted inline">Phone: </dt>
                  <dd className="inline font-medium">{selected.phone}</dd>
                </div>
                <div>
                  <dt className="text-dark-espresso-muted inline">Email: </dt>
                  <dd className="inline font-medium">{selected.email}</dd>
                </div>
                <div>
                  <dt className="text-dark-espresso-muted inline">Venue: </dt>
                  <dd className="inline">
                    {selected.preferredVenue || selected.eventLocation || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-dark-espresso-muted inline">Budget: </dt>
                  <dd className="inline">{selected.budgetRange || "—"}</dd>
                </div>
              </dl>

              <form onSubmit={handleSaveChanges} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="inspector-status"
                    className="text-dark-espresso mb-1 block text-xs font-semibold"
                  >
                    Status
                  </label>
                  <Select
                    id="inspector-status"
                    value={nextStatus}
                    onChange={(e) =>
                      setNextStatus(e.target.value as InquiryStatus)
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
                    className="text-dark-espresso mb-1 block text-xs font-semibold"
                  >
                    Assigned to
                  </label>
                  <Select
                    id="inspector-assignee"
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                  >
                    <option value="">Unassigned</option>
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
                    className="text-dark-espresso mb-1 block text-xs font-semibold"
                  >
                    Internal notes
                  </label>
                  <Textarea
                    id="inspector-notes"
                    rows={3}
                    value={noteBody}
                    onChange={(e) => setNoteBody(e.target.value)}
                    placeholder="Add an internal follow-up note..."
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  disabled={saving}
                  className="rounded-lg"
                >
                  {saving ? "Saving..." : "Save changes"}
                </Button>
              </form>

              <div className="border-warm-ivory-border mt-4 border-t pt-3">
                <Link
                  href={`/admin/inquiries/${selected.id}`}
                  className="text-royal-wine text-xs font-medium hover:underline"
                >
                  Open full history &amp; actions →
                </Link>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
