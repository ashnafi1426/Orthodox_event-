"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { InvitationOrderStatus } from "@/generated/prisma/client";
import {
  addInvitationOrderNoteAction,
  assignInvitationOrderAction,
  createInvitationFromOrderAction,
  updateInvitationOrderStatusAction,
} from "@/modules/invitations/admin-actions";
import { getAllowedNextOrderStatuses } from "@/modules/invitations/workflow";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";

export interface OrderNote {
  id: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface OrderDetailManagerProps {
  orderId: string;
  currentStatus: InvitationOrderStatus;
  assignedToId: string | null;
  staffOptions: Array<{ id: string; name: string }>;
  notes: OrderNote[];
  existingInvitationId?: string | null;
}

export function InvitationOrderDetailManager({
  orderId,
  currentStatus,
  assignedToId,
  staffOptions,
  notes,
  existingInvitationId,
}: OrderDetailManagerProps) {
  const router = useRouter();
  const [assignee, setAssignee] = React.useState(assignedToId ?? "");
  const [noteBody, setNoteBody] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const nextStatuses = getAllowedNextOrderStatuses(currentStatus);

  const handleStatusChange = async (toStatus: InvitationOrderStatus) => {
    setBusy(true);
    setFeedback(null);
    const res = await updateInvitationOrderStatusAction({ orderId, toStatus });
    setBusy(false);
    setFeedback(res.message);
    router.refresh();
  };

  const handleAssign = async (val: string) => {
    setAssignee(val);
    setBusy(true);
    const res = await assignInvitationOrderAction({
      orderId,
      assignedToId: val || null,
    });
    setBusy(false);
    setFeedback(res.message);
    router.refresh();
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteBody.trim()) return;
    setBusy(true);
    const res = await addInvitationOrderNoteAction({
      orderId,
      body: noteBody,
    });
    setBusy(false);
    setFeedback(res.message);
    if (res.ok) {
      setNoteBody("");
      router.refresh();
    }
  };

  const handleCreateInvitation = async () => {
    setBusy(true);
    const res = await createInvitationFromOrderAction(orderId);
    setBusy(false);
    if (res.ok && res.invitationId) {
      router.push(`/admin/invitations/editor/${res.invitationId}`);
    } else {
      setFeedback(res.message ?? "Could not create invitation.");
    }
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="border-antique-gold bg-warm-ivory-soft text-dark-espresso rounded-sm border px-4 py-3 text-sm">
          {feedback}
        </div>
      )}

      {/* Status Workflow */}
      <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-dark-espresso-muted text-xs font-semibold tracking-wider uppercase">
              Current Status
            </p>
            <p className="text-royal-wine mt-1 text-lg font-semibold">
              {currentStatus.replace("_", " ")}
            </p>
          </div>

          <Button
            type="button"
            variant="gold"
            disabled={busy}
            onClick={handleCreateInvitation}
          >
            {existingInvitationId
              ? "Open Invitation Editor"
              : "Create Invitation from Order"}
          </Button>
        </div>

        {nextStatuses.length > 0 && (
          <div className="border-warm-ivory-border flex flex-wrap gap-2 border-t pt-4">
            {nextStatuses.map((st) => (
              <Button
                key={st}
                type="button"
                variant={st === "CANCELLED" ? "secondary" : "primary"}
                size="md"
                disabled={busy}
                onClick={() => handleStatusChange(st)}
              >
                Move to {st.replace("_", " ")}
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* Staff Assignment */}
      <div className="border-warm-ivory-border bg-warm-ivory-soft rounded-sm border p-6">
        <label className="text-dark-espresso-muted mb-2 block text-xs font-semibold tracking-wider uppercase">
          Assigned Designer / Coordinator
        </label>
        <Select
          value={assignee}
          disabled={busy}
          onChange={(e) => handleAssign(e.target.value)}
        >
          <option value="">Unassigned</option>
          {staffOptions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
      </div>

      {/* Internal Notes */}
      <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
        <h3 className="text-dark-espresso text-base font-medium">
          Internal Design Notes
        </h3>

        {notes.length === 0 ? (
          <p className="text-dark-espresso-muted text-xs">No notes yet.</p>
        ) : (
          <ul className="space-y-3">
            {notes.map((n) => (
              <li
                key={n.id}
                className="border-warm-ivory-border bg-warm-ivory rounded-sm border p-3 text-sm"
              >
                <div className="text-dark-espresso-muted flex items-center justify-between text-xs">
                  <span className="text-dark-espresso font-semibold">
                    {n.authorName}
                  </span>
                  <span>{new Date(n.createdAt).toLocaleString()}</span>
                </div>
                <p className="mt-1 whitespace-pre-wrap">{n.body}</p>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleAddNote} className="space-y-3 pt-2">
          <Textarea
            rows={3}
            placeholder="Add an internal design or proof note..."
            value={noteBody}
            onChange={(e) => setNoteBody(e.target.value)}
          />
          <Button type="submit" variant="primary" size="md" disabled={busy}>
            Add Note
          </Button>
        </form>
      </div>
    </div>
  );
}
