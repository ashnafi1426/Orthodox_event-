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

function pad(value: number, length = 2): string {
  return String(value).padStart(length, "0");
}

/** Reads "2027-03-27" or an English date such as "Saturday, March 27, 2027". */
export function parseInvitationDate(
  raw: string | null | undefined
): { year: number; month: number; day: number } | null {
  const text = raw?.trim() ?? "";
  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/);
  if (iso) {
    const [year, month, day] = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
    const check = new Date(Date.UTC(year, month - 1, day));
    return check.getUTCMonth() === month - 1 && check.getUTCDate() === day
      ? { year, month, day }
      : null;
  }
  if (!/[a-z]{3,}/i.test(text) || !/\b\d{4}\b/.test(text)) return null;
  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime())
    ? null
    : {
        year: parsed.getFullYear(),
        month: parsed.getMonth() + 1,
        day: parsed.getDate(),
      };
}

/** Reads "09:30" or "9:30 AM". Anything else, such as Ethiopian clock time, is null. */
function parseClockTime(
  raw: string | undefined
): { hours: number; minutes: number } | null {
  const match = raw?.trim().match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const half = match[3]?.toLowerCase();
  if (minutes > 59 || hours > 23 || (half && (hours < 1 || hours > 12))) {
    return null;
  }
  if (half === "pm" && hours < 12) hours += 12;
  if (half === "am" && hours === 12) hours = 0;
  return { hours, minutes };
}

function formatIcsUtc(d: Date): string {
  return d
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

/**
 * Generates an RFC 5545 .ics calendar event string for an invitation, or null when
 * the date cannot be understood. Times are the local time at the celebration, so
 * they carry no "Z"; without a clear time the event covers the whole day.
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
}): string | null {
  const day = parseInvitationDate(input.date);
  if (!day) return null;
  const clock = parseClockTime(input.time);

  // UTC arithmetic is used only to add hours or days without a time zone shift.
  const start = new Date(
    Date.UTC(
      day.year,
      day.month - 1,
      day.day,
      clock?.hours ?? 0,
      clock?.minutes ?? 0
    )
  );
  const end = new Date(start.getTime() + (clock ? 2 : 24) * 60 * 60 * 1000);
  const dateOf = (d: Date) =>
    `${pad(d.getUTCFullYear(), 4)}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
  const stamp = (d: Date) =>
    clock
      ? `:${dateOf(d)}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00`
      : `;VALUE=DATE:${dateOf(d)}`;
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
    `DTSTART${stamp(start)}`,
    `DTEND${stamp(end)}`,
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
