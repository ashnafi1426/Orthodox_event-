import crypto from "node:crypto";
import QRCode from "qrcode";

/**
 * Generates an unguessable URL-safe lowercase slug with >= 12 random characters.
 */
export function generateUnguessableSlug(prefix?: string): string {
  const cleanPrefix = (prefix ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 24);
  const randomPart = crypto.randomBytes(7).toString("hex"); // 14 hex chars
  return cleanPrefix ? `${cleanPrefix}-${randomPart}` : randomPart;
}

/**
 * Validates an explicit Google Maps URL or builds one from latitude/longitude.
 */
export function resolveMapUrl(input: {
  mapUrl?: string | null;
  lat?: string | null;
  lng?: string | null;
}): string | undefined {
  const rawUrl = input.mapUrl?.trim();
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.toString();
      }
    } catch {
      return undefined;
    }
  }

  const latNum = input.lat ? Number(input.lat.trim()) : Number.NaN;
  const lngNum = input.lng ? Number(input.lng.trim()) : Number.NaN;
  if (
    Number.isFinite(latNum) &&
    Number.isFinite(lngNum) &&
    latNum >= -90 &&
    latNum <= 90 &&
    lngNum >= -180 &&
    lngNum <= 180
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${latNum},${lngNum}`;
  }

  return undefined;
}

function escapeIcsText(val: string): string {
  return val
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function formatIcsUtc(d: Date): string {
  return d
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

/**
 * Generates an RFC 5545 .ics calendar event string for an invitation.
 */
export function buildInvitationIcs(input: {
  uid: string;
  title: string;
  date: string;
  time?: string;
  church?: string;
  venue?: string;
  description?: string;
  url: string;
}): string {
  const parsedDate = new Date(input.date);
  const start = Number.isNaN(parsedDate.getTime())
    ? new Date("2027-01-01T09:00:00Z")
    : parsedDate;

  if (input.time) {
    const match = input.time.match(/(\d{1,2}):(\d{2})/);
    if (match) {
      const hours = Number(match[1]);
      const mins = Number(match[2]);
      if (hours >= 0 && hours <= 23 && mins >= 0 && mins <= 59) {
        start.setUTCHours(hours, mins, 0, 0);
      }
    }
  }

  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const locationParts = [input.church, input.venue].filter(Boolean);
  const location = locationParts.join(" — ");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SEPHELIA Orthodox Events//Digital Invitations//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${input.uid}@sephelia`,
    `DTSTAMP:${formatIcsUtc(new Date())}`,
    `DTSTART:${formatIcsUtc(start)}`,
    `DTEND:${formatIcsUtc(end)}`,
    `SUMMARY:${escapeIcsText(input.title)}`,
    ...(location ? [`LOCATION:${escapeIcsText(location)}`] : []),
    ...(input.description
      ? [`DESCRIPTION:${escapeIcsText(input.description)}`]
      : []),
    `URL:${input.url}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return `${lines.join("\r\n")}\r\n`;
}

export async function generateInvitationQrSvg(url: string): Promise<string> {
  return QRCode.toString(url, {
    type: "svg",
    margin: 2,
    color: {
      dark: "#33221F",
      light: "#F6EFE3",
    },
  });
}

export async function generateInvitationQrPng(url: string): Promise<Buffer> {
  return QRCode.toBuffer(url, {
    type: "png",
    width: 1024,
    margin: 2,
    color: {
      dark: "#33221F",
      light: "#F6EFE3",
    },
  });
}

function escapeCsvCell(raw: string | null | undefined): string {
  const val = raw ?? "";
  const safe = /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
  if (safe.includes(",") || safe.includes('"') || safe.includes("\n")) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export interface RsvpCsvRow {
  id: string;
  guestName: string;
  attending: string;
  partySize: number;
  phone: string | null;
  email: string | null;
  message: string | null;
  isDuplicate: boolean;
  createdAt: Date;
}

export function buildRsvpCsv(rows: RsvpCsvRow[]): string {
  const headers = [
    "ID",
    "Guest Name",
    "Attending",
    "Party Size",
    "Phone",
    "Email",
    "Message",
    "Marked Duplicate",
    "Submitted At",
  ];

  const lines = [
    headers.join(","),
    ...rows.map((r) =>
      [
        r.id,
        r.guestName,
        r.attending,
        String(r.partySize),
        r.phone,
        r.email,
        r.message,
        r.isDuplicate ? "YES" : "NO",
        r.createdAt.toISOString(),
      ]
        .map(escapeCsvCell)
        .join(",")
    ),
  ];

  return `\uFEFF${lines.join("\r\n")}`;
}
