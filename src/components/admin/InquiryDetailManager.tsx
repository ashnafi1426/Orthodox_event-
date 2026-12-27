"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Mail, MessageCircle, Phone } from "lucide-react";
import type { InquiryStatus } from "@/generated/prisma/client";
import { toWhatsAppNumber } from "@/lib/phone";
import {
  addInquiryNoteAction,
  anonymizeInquiryAction,
  assignInquiryAction,
  sendInquiryReplyAction,
  updateInquiryStatusAction,
} from "@/modules/inquiries/admin-actions";
import { getAllowedNextStatuses } from "@/modules/inquiries/workflow";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import {
  INQUIRY_STATUS_LABELS,
  InquiryStatusBadge,
} from "@/components/admin/InquiryStatusBadge";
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
  assignedToName: string | null;
  createdAt: string;
  notes: Array<{
    id: string;
    body: string;
    authorName: string;
    createdAt: string;
  }>;
  history: Array<{
    id: string;
    fromStatus: InquiryStatus | null;
    toStatus: InquiryStatus;
    note: string | null;
    changedByName: string;
    createdAt: string;
  }>;
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  am: "Amharic",
  om: "Afaan Oromoo",
};

export function InquiryDetailManager({
  inquiry,
  staff,
  canUpdate,
  canAssign,
  emailReady,
}: {
  inquiry: InquiryDetailView;
  staff: Array<{ id: string; name: string; role: string }>;
  canUpdate: boolean;
  canAssign: boolean;
  /** False when the website has no email service: staff use their own email app. */
  emailReady: boolean;
}) {
  const router = useRouter();
  const { addToast } = useToast();

  const allowedNext = getAllowedNextStatuses(inquiry.status);
  const [selectedNextStatus, setSelectedNextStatus] = React.useState<{
    base: InquiryStatus;
    value: string;
  } | null>(null);
  const nextStatus =
    selectedNextStatus?.base === inquiry.status
      ? selectedNextStatus.value
      : (allowedNext[0] ?? "");

  const [statusNote, setStatusNote] = React.useState("");
  const [noteBody, setNoteBody] = React.useState("");
  const [selectedAssignee, setSelectedAssignee] = React.useState<{
    base: string | null;
    value: string;
  } | null>(null);
  const assignee =
    selectedAssignee?.base === inquiry.assignedToId
      ? selectedAssignee.value
      : (inquiry.assignedToId ?? "");
  const [busy, setBusy] = React.useState(false);
  const [confirmAnon, setConfirmAnon] = React.useState(false);

  const [replySubject, setReplySubject] = React.useState(
    "Your request to SEPHÉLIA Orthodox Events"
  );
  const [replyBody, setReplyBody] = React.useState("");

  const cleanWa = toWhatsAppNumber(inquiry.phone);
  const mailHref = `mailto:${inquiry.email}?subject=${encodeURIComponent(replySubject)}&body=${encodeURIComponent(replyBody)}`;

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailReady) return;
    setBusy(true);
    try {
      const res = await sendInquiryReplyAction({
        inquiryId: inquiry.id,
        subject: replySubject,
        body: replyBody,
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        setReplyBody("");
        router.refresh();
      }
    } catch {
      addToast({ title: "The email was not sent. Try again.", tone: "error" });
    } finally {
      setBusy(false);
    }
  };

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
    setSelectedAssignee({ base: inquiry.assignedToId, value: val });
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
        <section className="border-espresso/12 bg-ivory space-y-4 rounded-sm border p-6">
          <div className="border-espresso/12 flex flex-wrap items-center justify-between gap-4 border-b pb-4">
            <div>
              <Badge variant="wine">{inquiry.type}</Badge>
              <h2 className="text-wine mt-2 text-2xl font-medium">
                {inquiry.fullName}
              </h2>
              <p className="text-espresso/70 text-xs">
                Submitted: {inquiry.createdAt} · Language:{" "}
                {LANGUAGE_NAMES[inquiry.locale] ?? inquiry.locale}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={`tel:${inquiry.phone}`}
                className="border-espresso bg-ivory text-espresso hover:bg-espresso/5 focus-visible:ring-wine inline-flex min-h-11 items-center gap-1.5 rounded-sm border px-3 text-xs font-medium focus-visible:ring-2 focus-visible:outline-none"
              >
                <Phone className="text-espresso h-4 w-4" aria-hidden="true" />
                <span>Call</span>
              </a>
              {cleanWa && (
                <a
                  href={`https://wa.me/${cleanWa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-espresso bg-ivory text-espresso hover:bg-espresso/5 focus-visible:ring-wine inline-flex min-h-11 items-center gap-1.5 rounded-sm border px-3 text-xs font-medium focus-visible:ring-2 focus-visible:outline-none"
                >
                  <MessageCircle
                    className="text-espresso h-4 w-4"
                    aria-hidden="true"
                  />
                  <span>WhatsApp</span>
                </a>
              )}
              <a
                href={mailHref}
                className="border-espresso bg-ivory text-espresso hover:bg-espresso/5 focus-visible:ring-wine inline-flex min-h-11 items-center gap-1.5 rounded-sm border px-3 text-xs font-medium focus-visible:ring-2 focus-visible:outline-none"
              >
                <Mail className="text-espresso h-4 w-4" aria-hidden="true" />
                <span>Email</span>
              </a>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-espresso/70 text-xs uppercase">Email</dt>
              <dd className="text-espresso font-medium">{inquiry.email}</dd>
            </div>
            <div>
              <dt className="text-espresso/70 text-xs uppercase">Phone</dt>
              <dd className="text-espresso font-medium">{inquiry.phone}</dd>
            </div>
            <div>
              <dt className="text-espresso/70 text-xs uppercase">
                Event Type / Ceremony
              </dt>
              <dd className="text-espresso">
                {[inquiry.eventType, inquiry.ceremonyType]
                  .filter(Boolean)
                  .join(" · ") || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-espresso/70 text-xs uppercase">Event Date</dt>
              <dd className="text-espresso">{inquiry.eventDate || "—"}</dd>
            </div>
            <div>
              <dt className="text-espresso/70 text-xs uppercase">
                Venue / Location
              </dt>
              <dd className="text-espresso">
                {inquiry.preferredVenue || inquiry.eventLocation || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-espresso/70 text-xs uppercase">
                Guest Count & Budget
              </dt>
              <dd className="text-espresso">
                {[inquiry.guestCountRange, inquiry.budgetRange]
                  .filter(Boolean)
                  .join(" · ") || "—"}
              </dd>
            </div>
          </dl>

          {inquiry.services.length > 0 && (
            <div>
              <p className="text-espresso/70 mb-2 text-xs uppercase">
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
            <div className="border-espresso/12 border-t pt-4">
              <p className="text-espresso/70 mb-1 text-xs uppercase">Message</p>
              <p className="text-espresso text-sm whitespace-pre-line">
                {inquiry.message}
              </p>
            </div>
          )}
        </section>

        {/* Reply to client */}
        {canUpdate && (
          <section className="border-espresso/12 bg-ivory space-y-4 rounded-sm border p-6">
            <div>
              <h3 className="text-espresso text-xl font-medium">
                Reply to Client
              </h3>
              <p className="text-espresso/75 mt-1 text-sm">
                {emailReady
                  ? `Sent to ${inquiry.email}. A copy is saved in the notes.`
                  : "The website cannot send email yet, so these buttons open your own email app or WhatsApp with your message."}{" "}
                The client wrote in{" "}
                {LANGUAGE_NAMES[inquiry.locale] ?? inquiry.locale}.
              </p>
            </div>
            <form onSubmit={handleReply} className="space-y-3">
              <FormField id="reply-subject" label="Subject">
                {(props) => (
                  <Input
                    {...props}
                    maxLength={200}
                    value={replySubject}
                    onChange={(e) => setReplySubject(e.target.value)}
                  />
                )}
              </FormField>
              <FormField id="reply-body" label="Message">
                {(props) => (
                  <Textarea
                    {...props}
                    rows={6}
                    maxLength={4500}
                    lang={inquiry.locale}
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                  />
                )}
              </FormField>
              <div className="flex flex-wrap gap-3">
                {emailReady ? (
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={busy || !replyBody.trim() || !replySubject.trim()}
                  >
                    Send Email
                  </Button>
                ) : (
                  <a
                    href={mailHref}
                    className={buttonClasses({ variant: "primary" })}
                  >
                    Open in Email App
                  </a>
                )}
                {cleanWa && (
                  <a
                    href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(replyBody)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClasses({ variant: "secondary" })}
                  >
                    Open in WhatsApp
                  </a>
                )}
              </div>
            </form>
          </section>
        )}

        {/* Internal Notes */}
        <section className="border-espresso/12 bg-ivory space-y-4 rounded-sm border p-6">
          <h3 className="text-espresso text-xl font-medium">
            Internal Staff Notes
          </h3>
          <form
            onSubmit={handleAddNote}
            className="space-y-3"
            hidden={!canUpdate}
          >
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
            <ul className="border-espresso/12 space-y-3 border-t pt-4">
              {inquiry.notes.map((n) => (
                <li
                  key={n.id}
                  className="border-l-gold bg-ivory border-espresso/12 rounded-sm border border-l-2 p-3 text-sm"
                >
                  <p className="text-espresso whitespace-pre-line">{n.body}</p>
                  <p className="text-espresso/70 mt-1 text-xs">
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
        <section className="border-espresso/12 bg-ivory space-y-4 rounded-sm border p-6">
          <div>
            <p className="text-espresso/70 text-xs uppercase">Current Status</p>
            <div className="mt-1">
              <InquiryStatusBadge status={inquiry.status} />
            </div>
          </div>

          {canUpdate && allowedNext.length > 0 && (
            <form onSubmit={handleStatusUpdate} className="space-y-3">
              <FormField id="next-status" label="Change Status">
                {(props) => (
                  <Select
                    {...props}
                    value={nextStatus}
                    onChange={(e) =>
                      setSelectedNextStatus({
                        base: inquiry.status,
                        value: e.target.value,
                      })
                    }
                  >
                    {allowedNext.map((s) => (
                      <option key={s} value={s}>
                        {INQUIRY_STATUS_LABELS[s]}
                      </option>
                    ))}
                  </Select>
                )}
              </FormField>
              <FormField
                id="status-note"
                label={
                  nextStatus === "CANCELLED"
                    ? "Cancellation Reason (Required)"
                    : "Status Note (Optional)"
                }
              >
                {(props) => (
                  <Textarea
                    {...props}
                    rows={2}
                    required={nextStatus === "CANCELLED"}
                    placeholder={
                      nextStatus === "CANCELLED"
                        ? "Explain why this inquiry is being cancelled..."
                        : undefined
                    }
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

          <div className="border-espresso/12 space-y-3 border-t pt-4">
            <FormField id="inq-assignee" label="Assigned Staff">
              {(props) => (
                <Select
                  {...props}
                  value={assignee}
                  disabled={busy || !canAssign}
                  onChange={(e) =>
                    setSelectedAssignee({
                      base: inquiry.assignedToId,
                      value: e.target.value,
                    })
                  }
                >
                  <option value="">Unassigned</option>
                  {inquiry.assignedToId &&
                    !staff.some((s) => s.id === inquiry.assignedToId) && (
                      <option value={inquiry.assignedToId}>
                        {inquiry.assignedToName}
                      </option>
                    )}
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.role})
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
            <Button
              type="button"
              variant="primary"
              fullWidth
              disabled={busy || !canAssign}
              onClick={() => handleAssign(assignee)}
            >
              Assign
            </Button>
          </div>
        </section>

        <section className="border-espresso/12 bg-ivory space-y-3 rounded-sm border p-6">
          <h3 className="text-espresso text-lg font-medium">Status History</h3>
          <ul className="space-y-2 text-xs">
            {inquiry.history.map((h) => (
              <li
                key={h.id}
                className="border-gold text-espresso/70 border-l-2 pl-3"
              >
                <p className="text-espresso font-medium">
                  {h.fromStatus
                    ? `${INQUIRY_STATUS_LABELS[h.fromStatus]} → `
                    : ""}
                  {INQUIRY_STATUS_LABELS[h.toStatus]}
                </p>
                {h.note && <p>{h.note}</p>}
                <p>
                  {h.changedByName} · {h.createdAt}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section
          className="border-wine/30 bg-ivory rounded-sm border p-6"
          hidden={!canUpdate}
        >
          <h3 className="text-wine text-sm font-semibold uppercase">
            Privacy & Retention
          </h3>
          <p className="text-espresso/70 mt-2 text-xs">
            Permanently removes the client&apos;s details and the staff notes,
            and archives this inquiry.
          </p>
          <Button
            variant="ghost"
            className="text-wine mt-3"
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
        description="This permanently removes the client's name, email, phone, message and all staff notes. It cannot be undone."
        confirmLabel="Anonymize"
      />
    </div>
  );
}
