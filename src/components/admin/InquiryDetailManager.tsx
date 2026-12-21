"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Mail, MessageCircle, Phone } from "lucide-react";
import type { InquiryStatus } from "@/generated/prisma/client";
import {
  addInquiryNoteAction,
  anonymizeInquiryAction,
  assignInquiryAction,
  updateInquiryStatusAction,
} from "@/modules/inquiries/admin-actions";
import { getAllowedNextStatuses } from "@/modules/inquiries/workflow";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useToast } from "@/components/admin/ToastContext";

export interface InquiryDetailView {
  id: string;
  type: string;
  status: InquiryStatus;
  fullName: string;
  email: string;
  phone: string;
  eventType: string | null;
  eventDate: string | null;
  eventLocation: string | null;
  preferredVenue: string | null;
  guestCountRange: string | null;
  ceremonyType: string | null;
  services: string[];
  budgetRange: string | null;
  message: string | null;
  locale: string;
  assignedToId: string | null;
  createdAt: string;
  notes: Array<{
    id: string;
    body: string;
    authorName: string;
    createdAt: string;
  }>;
  history: Array<{
    id: string;
    fromStatus: string | null;
    toStatus: string;
    note: string | null;
    changedByName: string;
    createdAt: string;
  }>;
}

export function InquiryDetailManager({
  inquiry,
  staff,
}: {
  inquiry: InquiryDetailView;
  staff: Array<{ id: string; name: string; role: string }>;
}) {
  const router = useRouter();
  const { addToast } = useToast();

  const allowedNext = getAllowedNextStatuses(inquiry.status);
  const [nextStatus, setNextStatus] = React.useState<string>(
    allowedNext[0] ?? ""
  );
  const [statusNote, setStatusNote] = React.useState("");
  const [noteBody, setNoteBody] = React.useState("");
  const [assignee, setAssignee] = React.useState(inquiry.assignedToId ?? "");
  const [busy, setBusy] = React.useState(false);
  const [confirmAnon, setConfirmAnon] = React.useState(false);

  const cleanWa = inquiry.phone.replace(/[^\d]/g, "");

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nextStatus) return;
    setBusy(true);
    try {
      const res = await updateInquiryStatusAction({
        inquiryId: inquiry.id,
        toStatus: nextStatus,
        note: statusNote,
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        setStatusNote("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteBody.trim()) return;
    setBusy(true);
    try {
      const res = await addInquiryNoteAction({
        inquiryId: inquiry.id,
        body: noteBody,
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        setNoteBody("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleAssign = async (val: string) => {
    setAssignee(val);
    setBusy(true);
    try {
      const res = await assignInquiryAction(inquiry.id, val || null);
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleAnonymize = async () => {
    setBusy(true);
    try {
      const res = await anonymizeInquiryAction(inquiry.id);
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        router.push("/admin/inquiries");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        {/* Core Details */}
        <section className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
          <div className="border-warm-ivory-border flex flex-wrap items-center justify-between gap-4 border-b pb-4">
            <div>
              <Badge variant="wine">{inquiry.type}</Badge>
              <h2 className="text-dark-espresso mt-2 text-2xl font-medium">
                {inquiry.fullName}
              </h2>
              <p className="text-dark-espresso-muted text-xs">
                Submitted: {inquiry.createdAt} · Locale:{" "}
                {inquiry.locale.toUpperCase()}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={`tel:${inquiry.phone}`}
                className="border-warm-ivory-border text-dark-espresso hover:bg-warm-ivory-muted inline-flex min-h-11 items-center gap-1.5 rounded-sm border px-3 text-xs font-medium"
              >
                <Phone className="text-royal-wine h-4 w-4" aria-hidden="true" />
                <span>Call</span>
              </a>
              {cleanWa && (
                <a
                  href={`https://wa.me/${cleanWa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-warm-ivory-border text-dark-espresso hover:bg-warm-ivory-muted inline-flex min-h-11 items-center gap-1.5 rounded-sm border px-3 text-xs font-medium"
                >
                  <MessageCircle
                    className="text-royal-wine h-4 w-4"
                    aria-hidden="true"
                  />
                  <span>WhatsApp</span>
                </a>
              )}
              <a
                href={`mailto:${inquiry.email}`}
                className="border-warm-ivory-border text-dark-espresso hover:bg-warm-ivory-muted inline-flex min-h-11 items-center gap-1.5 rounded-sm border px-3 text-xs font-medium"
              >
                <Mail className="text-royal-wine h-4 w-4" aria-hidden="true" />
                <span>Email</span>
              </a>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-dark-espresso-muted text-xs uppercase">
                Email
              </dt>
              <dd className="font-medium">{inquiry.email}</dd>
            </div>
            <div>
              <dt className="text-dark-espresso-muted text-xs uppercase">
                Phone
              </dt>
              <dd className="font-medium">{inquiry.phone}</dd>
            </div>
            <div>
              <dt className="text-dark-espresso-muted text-xs uppercase">
                Event Type / Ceremony
              </dt>
              <dd>{inquiry.ceremonyType || inquiry.eventType || "—"}</dd>
            </div>
            <div>
              <dt className="text-dark-espresso-muted text-xs uppercase">
                Event Date
              </dt>
              <dd>{inquiry.eventDate || "—"}</dd>
            </div>
            <div>
              <dt className="text-dark-espresso-muted text-xs uppercase">
                Venue / Location
              </dt>
              <dd>{inquiry.preferredVenue || inquiry.eventLocation || "—"}</dd>
            </div>
            <div>
              <dt className="text-dark-espresso-muted text-xs uppercase">
                Guest Count & Budget
              </dt>
              <dd>
                {[inquiry.guestCountRange, inquiry.budgetRange]
                  .filter(Boolean)
                  .join(" · ") || "—"}
              </dd>
            </div>
          </dl>

          {inquiry.services.length > 0 && (
            <div>
              <p className="text-dark-espresso-muted mb-2 text-xs uppercase">
                Requested Services
              </p>
              <div className="flex flex-wrap gap-2">
                {inquiry.services.map((s) => (
                  <Badge key={s} variant="neutral">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {inquiry.message && (
            <div className="border-warm-ivory-border border-t pt-4">
              <p className="text-dark-espresso-muted mb-1 text-xs uppercase">
                Message
              </p>
              <p className="text-dark-espresso text-sm whitespace-pre-line">
                {inquiry.message}
              </p>
            </div>
          )}
        </section>

        {/* Internal Notes */}
        <section className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
          <h3 className="text-dark-espresso text-xl font-medium">
            Internal Staff Notes
          </h3>
          <form onSubmit={handleAddNote} className="space-y-3">
            <FormField id="inq-note" label="Add Note">
              {(props) => (
                <Textarea
                  {...props}
                  rows={3}
                  value={noteBody}
                  onChange={(e) => setNoteBody(e.target.value)}
                  placeholder="Record call summary, consultation notes, or next steps..."
                />
              )}
            </FormField>
            <Button type="submit" variant="secondary" disabled={busy}>
              Add Note
            </Button>
          </form>

          {inquiry.notes.length > 0 && (
            <ul className="border-warm-ivory-border space-y-3 border-t pt-4">
              {inquiry.notes.map((n) => (
                <li
                  key={n.id}
                  className="border-warm-ivory-muted bg-warm-ivory rounded-sm border p-3 text-sm"
                >
                  <p className="text-dark-espresso">{n.body}</p>
                  <p className="text-dark-espresso-muted mt-1 text-xs">
                    {n.authorName} · {n.createdAt}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Right Column: Status Workflow, Assignment, History & Retention */}
      <aside className="space-y-6 lg:col-span-4">
        <section className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
          <div>
            <p className="text-dark-espresso-muted text-xs uppercase">
              Current Status
            </p>
            <Badge variant="wine" className="mt-1">
              {inquiry.status}
            </Badge>
          </div>

          {allowedNext.length > 0 && (
            <form onSubmit={handleStatusUpdate} className="space-y-3">
              <FormField id="next-status" label="Advance Status">
                {(props) => (
                  <Select
                    {...props}
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                  >
                    {allowedNext.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                )}
              </FormField>
              <FormField id="status-note" label="Status Note (Optional)">
                {(props) => (
                  <Textarea
                    {...props}
                    rows={2}
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                  />
                )}
              </FormField>
              <Button type="submit" variant="primary" fullWidth disabled={busy}>
                Update Status
              </Button>
            </form>
          )}

          <div className="border-warm-ivory-border border-t pt-4">
            <FormField id="inq-assignee" label="Assigned Staff">
              {(props) => (
                <Select
                  {...props}
                  value={assignee}
                  disabled={busy}
                  onChange={(e) => handleAssign(e.target.value)}
                >
                  <option value="">Unassigned</option>
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.role})
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
          </div>
        </section>

        <section className="border-warm-ivory-border bg-warm-ivory-soft space-y-3 rounded-sm border p-6">
          <h3 className="text-dark-espresso text-lg font-medium">
            Status History
          </h3>
          <ul className="space-y-2 text-xs">
            {inquiry.history.map((h) => (
              <li
                key={h.id}
                className="border-antique-gold text-dark-espresso-muted border-l-2 pl-3"
              >
                <p className="text-dark-espresso font-medium">
                  {h.fromStatus ? `${h.fromStatus} → ` : ""}
                  {h.toStatus}
                </p>
                {h.note && <p>{h.note}</p>}
                <p>
                  {h.changedByName} · {h.createdAt}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-royal-wine/30 bg-warm-ivory-soft rounded-sm border p-6">
          <h3 className="text-royal-wine text-sm font-semibold uppercase">
            Privacy & Retention
          </h3>
          <p className="text-dark-espresso-muted mt-2 text-xs">
            Permanently scrub client PII and archive this inquiry record.
          </p>
          <Button
            variant="ghost"
            className="text-royal-wine mt-3"
            disabled={busy}
            onClick={() => setConfirmAnon(true)}
          >
            Anonymize & Archive
          </Button>
        </section>
      </aside>

      <ConfirmDialog
        open={confirmAnon}
        onClose={() => setConfirmAnon(false)}
        onConfirm={handleAnonymize}
        busy={busy}
        title="Anonymize & Archive Inquiry"
        description="This permanently scrubs the client's name, email, phone, and message from the database and records an audit log entry."
        confirmLabel="Anonymize"
      />
    </div>
  );
}
