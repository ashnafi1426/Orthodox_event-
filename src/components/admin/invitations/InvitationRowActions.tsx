"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { RowActionMenu } from "@/components/admin/RowActionMenu";
import { useToast } from "@/components/admin/ToastContext";
import {
  deleteClientInvitationAction,
  deleteInvitationOrderAction,
} from "@/modules/invitations/admin-actions";

function DeleteConfirmModal({
  title,
  description,
  busy,
  onCancel,
  onConfirm,
}: {
  title: string;
  description: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="bg-espresso/60 fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div
        className="border-espresso/15 bg-ivory w-full max-w-md rounded-2xl border p-6 text-left shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-espresso text-base font-bold">{title}</h3>
            <p className="text-espresso/75 mt-1 text-xs leading-relaxed">
              {description}
            </p>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="border-espresso/25 text-espresso hover:bg-espresso/5 h-9 cursor-pointer rounded-xl border px-4 text-xs font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="h-9 cursor-pointer rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
          >
            {busy ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ClientInvitationRowActions({
  id,
  label,
  locale,
  slug,
  canDelete,
}: {
  id: string;
  label: string;
  locale: string;
  slug: string;
  canDelete: boolean;
}) {
  const router = useRouter();
  const { addToast } = useToast();
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const handleDelete = async () => {
    setBusy(true);
    try {
      const res = await deleteClientInvitationAction(id);
      if (!res.ok) {
        addToast(res.message ?? "Could not delete invitation.", "error");
        return;
      }
      addToast(res.message ?? "Client invitation deleted.", "success");
      setConfirmOpen(false);
      router.refresh();
    } catch {
      addToast("Could not delete invitation.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <RowActionMenu
        label={`Actions for ${label}`}
        items={[
          {
            label: "Edit & RSVPs",
            icon: "edit",
            href: `/admin/invitations/${id}`,
            tone: "warning",
          },
          {
            label: "View Public Page",
            icon: "external",
            href: `/${locale}/invite/${slug}`,
            target: "_blank",
            tone: "primary",
          },
          ...(canDelete
            ? [
                {
                  label: "Delete",
                  icon: "delete" as const,
                  onClick: () => setConfirmOpen(true),
                  tone: "danger" as const,
                },
              ]
            : []),
        ]}
      />
      {confirmOpen && (
        <DeleteConfirmModal
          title="Delete Client Invitation"
          description={`Are you sure you want to delete "${label}"? Its public link will be deactivated and removed from the active list.`}
          busy={busy}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={handleDelete}
        />
      )}
    </>
  );
}

export function InvitationOrderRowActions({
  id,
  clientName,
  canDelete,
}: {
  id: string;
  clientName: string;
  canDelete: boolean;
}) {
  const router = useRouter();
  const { addToast } = useToast();
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const handleDelete = async () => {
    setBusy(true);
    try {
      const res = await deleteInvitationOrderAction(id);
      if (!res.ok) {
        addToast(res.message ?? "Could not delete order.", "error");
        return;
      }
      addToast(res.message ?? "Invitation order deleted.", "success");
      setConfirmOpen(false);
      router.refresh();
    } catch {
      addToast("Could not delete order.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <RowActionMenu
        label={`Actions for ${clientName}`}
        items={[
          {
            label: "Open Order",
            icon: "view",
            href: `/admin/invitations/orders/${id}`,
            tone: "primary",
          },
          ...(canDelete
            ? [
                {
                  label: "Delete",
                  icon: "delete" as const,
                  onClick: () => setConfirmOpen(true),
                  tone: "danger" as const,
                },
              ]
            : []),
        ]}
      />
      {confirmOpen && (
        <DeleteConfirmModal
          title="Delete Invitation Order"
          description={`Are you sure you want to delete the invitation order for "${clientName}"?`}
          busy={busy}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={handleDelete}
        />
      )}
    </>
  );
}
