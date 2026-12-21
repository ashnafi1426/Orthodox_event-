import type { InquiryStatus } from "@/generated/prisma/client";

export const VALID_INQUIRY_TRANSITIONS: Record<InquiryStatus, InquiryStatus[]> =
  {
    NEW: ["CONTACTED", "CONSULTATION_SCHEDULED", "CANCELLED"],
    CONTACTED: ["CONSULTATION_SCHEDULED", "PROPOSAL_SENT", "CANCELLED"],
    CONSULTATION_SCHEDULED: ["PROPOSAL_SENT", "CONFIRMED", "CANCELLED"],
    PROPOSAL_SENT: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["COMPLETED", "CANCELLED"],
    COMPLETED: [],
    CANCELLED: ["NEW"],
  };

export function isValidStatusTransition(
  fromStatus: InquiryStatus,
  toStatus: InquiryStatus
): boolean {
  if (fromStatus === toStatus) return false;
  return VALID_INQUIRY_TRANSITIONS[fromStatus]?.includes(toStatus) ?? false;
}

export function getAllowedNextStatuses(
  current: InquiryStatus
): InquiryStatus[] {
  return VALID_INQUIRY_TRANSITIONS[current] ?? [];
}

function escapeCsvCell(raw: string | null | undefined): string {
  const val = raw ?? "";
  // Prevent CSV formula injection in Excel/Sheets
  const safe = /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
  if (safe.includes(",") || safe.includes('"') || safe.includes("\n")) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export interface CsvInquiryRow {
  id: string;
  type: string;
  status: string;
  fullName: string;
  email: string;
  phone: string;
  eventType: string | null;
  eventDate: Date | null;
  eventLocation: string | null;
  preferredVenue: string | null;
  guestCountRange: string | null;
  budgetRange: string | null;
  locale: string;
  createdAt: Date;
}

export function buildInquiriesCsv(rows: CsvInquiryRow[]): string {
  const headers = [
    "ID",
    "Type",
    "Status",
    "Full Name",
    "Email",
    "Phone",
    "Event Type",
    "Event Date",
    "Location / Venue",
    "Guest Count",
    "Budget Range",
    "Locale",
    "Submitted At",
  ];

  const lines = [
    headers.join(","),
    ...rows.map((r) =>
      [
        r.id,
        r.type,
        r.status,
        r.fullName,
        r.email,
        r.phone,
        r.eventType,
        r.eventDate ? r.eventDate.toISOString().slice(0, 10) : "",
        r.eventLocation || r.preferredVenue || "",
        r.guestCountRange,
        r.budgetRange,
        r.locale,
        r.createdAt.toISOString(),
      ]
        .map((c) => escapeCsvCell(c))
        .join(",")
    ),
  ];

  return "\uFEFF" + lines.join("\r\n");
}
