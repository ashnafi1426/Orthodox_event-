import { describe, expect, it } from "vitest";
import { getLocalized, getTranslationCompleteness } from "./localized";

describe("getLocalized", () => {
  it("returns requested locale when present and non-empty", () => {
    const entity = {
      en: { title: "Orthodox Wedding" },
      am: { title: "የኦርቶዶክስ ሠርግ" },
      om: { title: "Cidha Ortodoksii" },
    };

    const res = getLocalized(entity, "am");
    expect(res.value).toEqual({ title: "የኦርቶዶክስ ሠርግ" });
    expect(res.resolvedLocale).toBe("am");
    expect(res.isFallback).toBe(false);
  });

  it("falls back to English when requested locale is missing or empty", () => {
    const entity = {
      en: { title: "Orthodox Wedding" },
      am: { title: "   " },
    };

    const resAm = getLocalized(entity, "am");
    expect(resAm.value).toEqual({ title: "Orthodox Wedding" });
    expect(resAm.resolvedLocale).toBe("en");
    expect(resAm.isFallback).toBe(true);

    const resOm = getLocalized(entity, "om");
    expect(resOm.value).toEqual({ title: "Orthodox Wedding" });
    expect(resOm.resolvedLocale).toBe("en");
    expect(resOm.isFallback).toBe(true);
  });
});

describe("getTranslationCompleteness", () => {
  it("flags missing locales and computes percentage", () => {
    const entity = {
      en: { title: "Teklil", summary: "Church ceremony" },
      am: { title: "ተክሊል", summary: "" },
    };

    const report = getTranslationCompleteness(entity, ["title", "summary"]);
    expect(report.complete).toBe(false);
    expect(report.missingLocales).toEqual(["am", "om"]);
    expect(report.missingByLocale.en).toEqual([]);
    expect(report.missingByLocale.am).toEqual(["summary"]);
    expect(report.missingByLocale.om).toEqual(["title", "summary"]);
    expect(report.percentage).toBe(50);
  });

  it("reports 100% complete when all locales and fields are filled", () => {
    const entity = {
      en: { title: "Teklil" },
      am: { title: "ተክሊል" },
      om: { title: "Tekliil" },
    };

    const report = getTranslationCompleteness(entity, ["title"]);
    expect(report.complete).toBe(true);
    expect(report.missingLocales).toEqual([]);
    expect(report.percentage).toBe(100);
  });
});
