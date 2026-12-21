"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { toggleRsvpDuplicateAction } from "@/modules/invitations/admin-actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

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
    <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-6 rounded-sm border p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-dark-espresso text-xl font-medium">
            Guest RSVP Responses
          </h2>
          <p className="text-dark-espresso-muted text-xs">
            Marked duplicates are excluded from confirmed headcount totals.
          </p>
        </div>

        <a
          href={`/api/admin/invitations/${invitationId}/rsvps/export`}
          className="border-royal-wine text-royal-wine hover:bg-royal-wine-tint inline-flex min-h-11 items-center gap-2 rounded-sm border px-4 text-xs font-medium"
        >
          <Download className="h-4 w-4" />
          Export RSVP CSV
        </a>
      </div>

      {/* Totals */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="border-warm-ivory-border bg-warm-ivory rounded-sm border p-4">
          <p className="text-dark-espresso-muted text-xs uppercase">Yes</p>
          <p className="text-royal-wine mt-1 text-2xl font-semibold">
            {yesCount}
          </p>
        </div>
        <div className="border-warm-ivory-border bg-warm-ivory rounded-sm border p-4">
          <p className="text-dark-espresso-muted text-xs uppercase">Maybe</p>
          <p className="text-dark-espresso mt-1 text-2xl font-semibold">
            {maybeCount}
          </p>
        </div>
        <div className="border-warm-ivory-border bg-warm-ivory rounded-sm border p-4">
          <p className="text-dark-espresso-muted text-xs uppercase">No</p>
          <p className="text-dark-espresso-muted mt-1 text-2xl font-semibold">
            {noCount}
          </p>
        </div>
        <div className="border-antique-gold/60 bg-warm-ivory rounded-sm border p-4">
          <p className="text-dark-espresso-muted text-xs uppercase">
            Confirmed Headcount
          </p>
          <p className="text-royal-wine mt-1 text-2xl font-semibold">
            {totalHeadcount}
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2">
        {(["ALL", "YES", "MAYBE", "NO"] as const).map((st) => (
          <Button
            key={st}
            type="button"
            size="md"
            variant={filter === st ? "primary" : "secondary"}
            onClick={() => setFilter(st)}
          >
            {st}
          </Button>
        ))}
      </div>

      {/* Table */}
      <div className="border-warm-ivory-border bg-warm-ivory overflow-x-auto rounded-sm border">
        <table className="w-full text-left text-sm">
          <thead className="border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso-muted border-b text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Guest</th>
              <th className="px-4 py-3">Attending</th>
              <th className="px-4 py-3">Party Size</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Message</th>
              <th className="px-4 py-3 text-right">Duplicate</th>
            </tr>
          </thead>
          <tbody className="divide-warm-ivory-border divide-y">
            {visible.map((item) => (
              <tr
                key={item.id}
                className={item.isDuplicate ? "opacity-60" : undefined}
              >
                <td className="px-4 py-3 font-medium">
                  {item.guestName}
                  {item.isDuplicate && (
                    <Badge variant="neutral" className="ml-2">
                      Duplicate
                    </Badge>
                  )}
                </td>
                <td className="px-4 py-3">
                  <Badge
                    variant={
                      item.attending === "YES"
                        ? "wine"
                        : item.attending === "MAYBE"
                          ? "gold"
                          : "neutral"
                    }
                  >
                    {item.attending}
                  </Badge>
                </td>
                <td className="px-4 py-3">{item.partySize}</td>
                <td className="text-dark-espresso-muted px-4 py-3 text-xs">
                  {[item.phone, item.email].filter(Boolean).join(" / ") || "—"}
                </td>
                <td className="max-w-xs truncate px-4 py-3 text-xs">
                  {item.message || "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    type="button"
                    size="md"
                    variant="ghost"
                    disabled={busyId === item.id}
                    onClick={() => handleToggleDuplicate(item)}
                  >
                    {item.isDuplicate ? "Unmark" : "Mark Duplicate"}
                  </Button>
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
    </div>
  );
}
