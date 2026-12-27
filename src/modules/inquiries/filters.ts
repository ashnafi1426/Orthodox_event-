import type { InquiryStatus, InquiryType } from "@/generated/prisma/client";

export const INQUIRY_STATUSES: InquiryStatus[] = [
  "NEW",
  "CONTACTED",
  "CONSULTATION_SCHEDULED",
  "PROPOSAL_SENT",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
];

export const INQUIRY_SORTS = {
  newest: "Newest first",
  oldest: "Oldest first",
  eventType: "Event type (A–Z)",
  eventDate: "Event date (soonest)",
  status: "Status",
  name: "Client name (A–Z)",
} as const;

export type InquirySort = keyof typeof INQUIRY_SORTS;

/** Filter values for "no event type given" and "nobody assigned". */
export const NO_VALUE = "none";

export interface InquiryFilters {
  q: string;
  status: InquiryStatus | "ALL";
  type: InquiryType | "ALL";
  eventType: string;
  assignedToId: string;
  dateFrom: string;
  dateTo: string;
  sort: InquirySort;
}

export const DEFAULT_INQUIRY_FILTERS: InquiryFilters = {
  q: "",
  status: "ALL",
  type: "ALL",
  eventType: "",
  assignedToId: "",
  dateFrom: "",
  dateTo: "",
  sort: "newest",
};

function validDate(raw: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return "";
  const parsed = new Date(`${raw}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === raw
    ? raw
    : "";
}

/** Reads filters from the page address. Unknown values are ignored, never passed to the database. */
export function parseInquiryFilters(
  get: (key: string) => string | null | undefined
): InquiryFilters {
  const text = (key: string) => (get(key) ?? "").trim().slice(0, 200);
  const status = text("status").toUpperCase() as InquiryStatus;
  const type = text("type").toUpperCase();
  const sort = text("sort");
  return {
    q: text("q"),
    status: INQUIRY_STATUSES.includes(status) ? status : "ALL",
    type: type === "WEDDING" || type === "GENERAL" ? type : "ALL",
    eventType: text("eventType"),
    assignedToId: text("assignedToId"),
    dateFrom: validDate(text("dateFrom")),
    dateTo: validDate(text("dateTo")),
    sort: Object.hasOwn(INQUIRY_SORTS, sort) ? (sort as InquirySort) : "newest",
  };
}

/** Address query for a set of filters; default values are left out. */
export function inquiryFilterQuery(filters: InquiryFilters, page = 1): string {
  const params = new URLSearchParams();
  for (const key of Object.keys(filters) as Array<keyof InquiryFilters>) {
    if (filters[key] !== DEFAULT_INQUIRY_FILTERS[key]) {
      params.set(key, filters[key]);
    }
  }
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `?${query}` : "";
}

/** Shared by the inquiry list and the CSV export so both always show the same rows. */
export function buildInquiryWhere(filters: InquiryFilters) {
  const { q } = filters;
  const contains = (value: string) => ({
    contains: value,
    mode: "insensitive" as const,
  });
  // "0911..." should also find the same number saved as "+251911...".
  const digits = q.replace(/[\s\-()+.]/g, "");
  const localPhone = /^0\d{6,}$/.test(digits) ? digits.slice(1) : "";

  return {
    deletedAt: null,
    ...(filters.status !== "ALL" ? { status: filters.status } : {}),
    ...(filters.type !== "ALL" ? { type: filters.type } : {}),
    ...(filters.eventType
      ? {
          eventType: filters.eventType === NO_VALUE ? null : filters.eventType,
        }
      : {}),
    ...(filters.assignedToId
      ? {
          assignedToId:
            filters.assignedToId === NO_VALUE ? null : filters.assignedToId,
        }
      : {}),
    ...(filters.dateFrom || filters.dateTo
      ? {
          createdAt: {
            ...(filters.dateFrom
              ? { gte: new Date(`${filters.dateFrom}T00:00:00.000Z`) }
              : {}),
            ...(filters.dateTo
              ? { lte: new Date(`${filters.dateTo}T23:59:59.999Z`) }
              : {}),
          },
        }
      : {}),
    ...(q
      ? {
          OR: [
            { fullName: contains(q) },
            { email: contains(q) },
            { phone: contains(q) },
            ...(localPhone ? [{ phone: contains(localPhone) }] : []),
            { eventType: contains(q) },
            { preferredVenue: contains(q) },
            { eventLocation: contains(q) },
            { message: contains(q) },
          ],
        }
      : {}),
  };
}

export function buildInquiryOrderBy(sort: InquirySort) {
  const newest = { createdAt: "desc" as const };
  const last = { sort: "asc" as const, nulls: "last" as const };
  switch (sort) {
    case "oldest":
      return [{ createdAt: "asc" as const }];
    case "eventType":
      return [{ eventType: last }, newest];
    case "eventDate":
      return [{ eventDate: last }, newest];
    case "status":
      return [{ status: "asc" as const }, newest];
    case "name":
      return [{ fullName: "asc" as const }, newest];
    default:
      return [newest];
  }
}
