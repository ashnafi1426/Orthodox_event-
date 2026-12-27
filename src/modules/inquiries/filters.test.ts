import { describe, expect, it } from "vitest";
import { toWhatsAppNumber } from "@/lib/phone";
import {
  DEFAULT_INQUIRY_FILTERS,
  buildInquiryOrderBy,
  buildInquiryWhere,
  inquiryFilterQuery,
  parseInquiryFilters,
} from "./filters";

const parse = (query: string) => {
  const params = new URLSearchParams(query);
  return parseInquiryFilters((key) => params.get(key));
};

describe("inquiry filters", () => {
  it("ignores unknown values instead of passing them to the database", () => {
    expect(
      parse("status=HACK&type=x&sort=constructor&dateFrom=2026-02-31&dateTo=x")
    ).toEqual(DEFAULT_INQUIRY_FILTERS);
  });

  it("keeps every filter when it builds the next page address", () => {
    const query =
      "status=NEW&eventType=Baptism+%26+Christening&assignedToId=none&sort=eventType";
    const filters = parse(query);
    expect(parse(inquiryFilterQuery(filters, 2).slice(1))).toEqual(filters);
    expect(inquiryFilterQuery(filters, 2)).toContain("page=2");
    expect(inquiryFilterQuery(DEFAULT_INQUIRY_FILTERS)).toBe("");
  });

  it("filters and sorts by event type and never shows archived inquiries", () => {
    expect(buildInquiryWhere(parse("eventType=Family+Event"))).toEqual({
      deletedAt: null,
      eventType: "Family Event",
    });
    expect(
      buildInquiryWhere(parse("eventType=none&assignedToId=none"))
    ).toEqual({ deletedAt: null, eventType: null, assignedToId: null });
    expect(buildInquiryOrderBy("eventType")[0]).toEqual({
      eventType: { sort: "asc", nulls: "last" },
    });
  });

  it("finds an international number from its local form", () => {
    expect(JSON.stringify(buildInquiryWhere(parse("q=0911223344")))).toContain(
      '"contains":"911223344"'
    );
  });
});

describe("toWhatsAppNumber", () => {
  it("adds the country code to Ethiopian local numbers", () => {
    expect(toWhatsAppNumber("0911 22 33 44")).toBe("251911223344");
    expect(toWhatsAppNumber("+251 911-223344")).toBe("251911223344");
    expect(toWhatsAppNumber("REDACTED")).toBe("");
  });
});
