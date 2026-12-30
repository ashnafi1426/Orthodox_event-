"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Clock, Download, X } from "lucide-react";
import {
  deleteRsvpAction,
  toggleRsvpDuplicateAction,
} from "@/modules/invitations/admin-actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { RowActionMenu } from "@/components/admin/RowActionMenu";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useToast } from "@/components/admin/ToastContext";

export interface AdminRsvpItem {
  id: string;
  guestName: string;
  phone: string | null;
  email: string | null;
  attending: "YES" | "NO" | "MAYBE";
  partySize: number;
  message: string | null;
  createdAt: string;
  isDuplicate: boolean;
}

export function AdminRsvpPanel({
  invitationId,
  rsvps,
}: {
  invitationId: string;
  rsvps: AdminRsvpItem[];
}) {
  const router = useRouter();
  const [filter, setFilter] = React.useState<"ALL" | "YES" | "NO" | "MAYBE">(
    "ALL"
  );
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const { addToast } = useToast();
  const [deleting, setDeleting] = React.useState<AdminRsvpItem | null>(null);

  const handleDelete = async () => {
    if (!deleting) return;
    setBusyId(deleting.id);
    try {
      const res = await deleteRsvpAction({
        invitationId,
        rsvpId: deleting.id,
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      router.refresh();
    } catch {
      addToast({ title: "The reply was not deleted.", tone: "error" });
    } finally {
      setBusyId(null);
      setDeleting(null);
    }
  };

  const nonDup = rsvps.filter((r) => !r.isDuplicate);
  const yesCount = nonDup.filter((r) => r.attending === "YES").length;
  const noCount = nonDup.filter((r) => r.attending === "NO").length;
  const maybeCount = nonDup.filter((r) => r.attending === "MAYBE").length;
  const totalHeadcount = nonDup
    .filter((r) => r.attending === "YES")
    .reduce((sum, r) => sum + r.partySize, 0);

  const visible =
    filter === "ALL" ? rsvps : rsvps.filter((r) => r.attending === filter);

  const handleToggleDuplicate = async (item: AdminRsvpItem) => {
    setBusyId(item.id);
    await toggleRsvpDuplicateAction({
      invitationId,
      rsvpId: item.id,
      isDuplicate: !item.isDuplicate,
    });
    setBusyId(null);
    router.refresh();
  };

  return (
    <div className="border-espresso/12 bg-ivory space-y-6 rounded-sm border p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-espresso text-xl font-medium">
            Guest RSVP Responses
          </h2>
          <p className="text-espresso/70 text-xs">
            Marked duplicates are excluded from confirmed headcount totals.
          </p>
        </div>

        <a
          href={`/api/admin/invitations/${invitationId}/rsvps/export`}
          className="bg-wine text-ivory hover:bg-wine/90 focus-visible:ring-wine inline-flex min-h-11 items-center gap-2 rounded-sm px-4 text-xs font-medium focus-visible:ring-2 focus-visible:outline-none"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export RSVP CSV
        </a>
      </div>

      {/* Totals */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="border-espresso/12 bg-ivory rounded-sm border p-4">
          <p className="text-espresso/70 text-xs uppercase">Attending</p>
          <p className="text-espresso mt-1 text-2xl font-semibold tabular-nums">
            {yesCount}
          </p>
        </div>
        <div className="border-espresso/12 bg-ivory rounded-sm border p-4">
          <p className="text-espresso/70 text-xs uppercase">Unsure / Maybe</p>
          <p className="text-espresso mt-1 text-2xl font-semibold tabular-nums">
            {maybeCount}
          </p>
        </div>
        <div className="border-espresso/12 bg-ivory rounded-sm border p-4">
          <p className="text-espresso/70 text-xs uppercase">Declined</p>
          <p className="text-espresso mt-1 text-2xl font-semibold tabular-nums">
            {noCount}
          </p>
        </div>
        <div className="border-espresso/12 border-t-gold bg-ivory rounded-sm border border-t-2 p-4">
          <p className="text-espresso/70 text-xs uppercase">
            Confirmed Headcount
          </p>
          <p className="text-espresso mt-1 text-2xl font-semibold tabular-nums">
            {totalHeadcount}
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "ALL", label: "All" },
            { key: "YES", label: "Attending" },
            { key: "MAYBE", label: "Unsure / Maybe" },
            { key: "NO", label: "Declined" },
          ] as const
        ).map(({ key, label }) => (
          <Button
            key={key}
            type="button"
            size="md"
            variant={filter === key ? "primary" : "secondary"}
            onClick={() => setFilter(key)}
          >
            {label}
          </Button>
        ))}
      </div>

      {/* Table */}
      <div className="w-full overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
        <table className="w-full text-left text-sm [&_th]:whitespace-nowrap">
          <thead className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold tracking-[0.04em] text-slate-500 uppercase dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Guest</th>
              <th className="px-4 py-3">Attending</th>
              <th className="px-4 py-3">Party Size</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Message</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
            {visible.map((item) => (
              <tr
                key={item.id}
                className={
                  item.isDuplicate
                    ? "bg-white opacity-60 transition-colors hover:bg-slate-50/70 dark:bg-slate-800"
                    : "bg-white transition-colors hover:bg-slate-50/70 dark:bg-slate-800"
                }
              >
                <td className="text-espresso px-4 py-3 font-medium">
                  {item.guestName}
                  {item.isDuplicate && (
                    <Badge variant="neutral" className="ml-2">
                      Duplicate
                    </Badge>
                  )}
                </td>
                <td className="px-4 py-3">
                  {item.attending === "YES" ? (
                    <span className="bg-espresso text-ivory border-espresso inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap">
                      <Check
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Attending</span>
                    </span>
                  ) : item.attending === "NO" ? (
                    <span className="bg-ivory text-wine border-wine inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap">
                      <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Declined</span>
                    </span>
                  ) : (
                    <span className="bg-ivory text-espresso/75 border-espresso/30 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap">
                      <Clock
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Unsure / Maybe</span>
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">{item.partySize}</td>
                <td className="text-dark-espresso-muted px-4 py-3 text-xs">
                  {[item.phone, item.email].filter(Boolean).join(" / ") || "—"}
                </td>
                <td className="max-w-xs truncate px-4 py-3 text-xs">
                  {item.message || "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  <RowActionMenu
                    label={`Actions for ${item.guestName}`}
                    items={[
                      {
                        label: item.isDuplicate
                          ? "Unmark Duplicate"
                          : "Mark Duplicate",
                        icon: "edit",
                        onClick: () => handleToggleDuplicate(item),
                        disabled: busyId === item.id,
                        tone: "warning",
                      },
                      {
                        label: "Delete",
                        icon: "delete",
                        onClick: () => setDeleting(item),
                        disabled: busyId === item.id,
                        tone: "danger",
                      },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="text-dark-espresso-muted px-4 py-8 text-center text-xs"
                >
                  No RSVP responses yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        busy={busyId !== null}
        title="Delete guest reply"
        description={`This permanently deletes the reply and contact details of ${deleting?.guestName ?? "this guest"}. It cannot be undone.`}
        confirmLabel="Delete reply"
      />
    </div>
  );
}
