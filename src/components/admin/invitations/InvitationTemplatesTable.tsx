"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp } from "lucide-react";
import {
  reorderInvitationTemplateAction,
  toggleInvitationTemplateActiveAction,
} from "@/modules/invitations/admin-actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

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
  canEdit,
}: {
  templates: AdminTemplateRow[];
  canEdit: boolean;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const handleToggle = async (tpl: AdminTemplateRow) => {
    setBusyId(tpl.id);
    await toggleInvitationTemplateActiveAction(tpl.id, !tpl.isActive);
    setBusyId(null);
    router.refresh();
  };

  const handleMove = async (tpl: AdminTemplateRow, delta: number) => {
    setBusyId(tpl.id);
    await reorderInvitationTemplateAction(
      tpl.id,
      Math.max(0, tpl.order + delta)
    );
    setBusyId(null);
    router.refresh();
  };

  return (
    <div className="border-warm-ivory-border bg-warm-ivory-soft overflow-x-auto rounded-sm border">
      <table className="w-full text-left text-sm">
        <thead className="border-warm-ivory-border bg-warm-ivory text-dark-espresso-muted border-b text-xs uppercase">
          <tr>
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">Template</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Languages</th>
            <th className="px-4 py-3">Orders</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-warm-ivory-border divide-y">
          {templates.map((tpl) => (
            <tr key={tpl.id}>
              <td className="px-4 py-3">
                <div className="flex items-center gap-1">
                  <span className="w-6 font-mono text-xs">{tpl.order}</span>
                  {canEdit && (
                    <>
                      <button
                        type="button"
                        aria-label={`Move ${tpl.title} up`}
                        disabled={busyId === tpl.id}
                        onClick={() => handleMove(tpl, -1)}
                        className="hover:bg-warm-ivory rounded p-1"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${tpl.title} down`}
                        disabled={busyId === tpl.id}
                        onClick={() => handleMove(tpl, 1)}
                        className="hover:bg-warm-ivory rounded p-1"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </td>
              <td className="px-4 py-3 font-medium">
                <Link
                  href={`/admin/invitations/templates/${tpl.id}`}
                  className="text-royal-wine hover:underline"
                >
                  {tpl.title}
                </Link>
                <p className="text-dark-espresso-muted text-xs">/{tpl.slug}</p>
              </td>
              <td className="px-4 py-3">{tpl.categoryTitle}</td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-1">
                  {tpl.supportedLocales.map((l) => (
                    <Badge key={l} variant="gold">
                      {l.toUpperCase()}
                    </Badge>
                  ))}
                </div>
              </td>
              <td className="px-4 py-3">{tpl.ordersCount}</td>
              <td className="px-4 py-3">
                <Badge variant={tpl.isActive ? "wine" : "neutral"}>
                  {tpl.isActive ? "Active" : "Inactive"}
                </Badge>
              </td>
              <td className="px-4 py-3 text-right">
                <div className="flex justify-end gap-2">
                  {canEdit && (
                    <>
                      <Button
                        type="button"
                        size="md"
                        variant="secondary"
                        disabled={busyId === tpl.id}
                        onClick={() => handleToggle(tpl)}
                      >
                        {tpl.isActive ? "Deactivate" : "Activate"}
                      </Button>
                      <Link
                        href={`/admin/invitations/templates/${tpl.id}`}
                        className="border-royal-wine text-royal-wine hover:bg-royal-wine-tint inline-flex min-h-9 items-center rounded-sm border px-3 text-xs font-medium"
                      >
                        Edit
                      </Link>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
