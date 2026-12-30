import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ADMIN_TRANSLATIONS,
  normalizeAdminLocale,
  pickLocalizedField,
  translateAdmin,
} from "./admin-i18n";

function flattenMessages(
  obj: Record<string, unknown>,
  prefix = ""
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      Object.assign(out, flattenMessages(v as Record<string, unknown>, key));
    } else if (typeof v === "string") {
      out[key] = v;
    }
  }
  return out;
}

describe("admin-i18n", () => {
  it("normalizes supported admin locales and defaults to en", () => {
    expect(normalizeAdminLocale("en")).toBe("en");
    expect(normalizeAdminLocale("am")).toBe("am");
    expect(normalizeAdminLocale("om")).toBe("om");
    expect(normalizeAdminLocale(null)).toBe("en");
    expect(normalizeAdminLocale(undefined)).toBe("en");
    expect(normalizeAdminLocale("fr")).toBe("en");
  });

  it("provides non-empty Amharic and Afaan Oromoo translations for every English admin key", () => {
    const enKeys = Object.keys(ADMIN_TRANSLATIONS.en);
    expect(enKeys.length).toBeGreaterThan(80);

    for (const key of enKeys) {
      expect(
        ADMIN_TRANSLATIONS.am[key]?.trim().length ?? 0,
        `Missing Amharic admin translation for "${key}"`
      ).toBeGreaterThan(0);
      expect(
        ADMIN_TRANSLATIONS.om[key]?.trim().length ?? 0,
        `Missing Afaan Oromoo admin translation for "${key}"`
      ).toBeGreaterThan(0);
    }
  });

  it("translates admin keys across en, am, and om and falls back safely", () => {
    expect(translateAdmin("en", "nav.inquiries")).toBe("Inquiries");
    expect(translateAdmin("am", "nav.inquiries")).toBe("ጥያቄዎች");
    expect(translateAdmin("om", "nav.inquiries")).toBe("Gaaffiiwwan");
    expect(translateAdmin("am", "unknown.key", "Fallback")).toBe("Fallback");
    expect(translateAdmin("om", "unknown.key")).toBe("unknown.key");
  });

  it("picks localized database fields for en, am, and om with en fallback", () => {
    const rows = [
      { locale: "en", title: "Wedding Planning" },
      { locale: "am", title: "የሰርግ ዝግጅት" },
      { locale: "om", title: "Qophii Cidhaa" },
    ];
    expect(pickLocalizedField(rows, "en", (r) => r.title, "slug")).toBe(
      "Wedding Planning"
    );
    expect(pickLocalizedField(rows, "am", (r) => r.title, "slug")).toBe(
      "የሰርግ ዝግጅት"
    );
    expect(pickLocalizedField(rows, "om", (r) => r.title, "slug")).toBe(
      "Qophii Cidhaa"
    );
    expect(
      pickLocalizedField(
        [{ locale: "en", title: "Only English" }],
        "am",
        (r) => r.title,
        "slug"
      )
    ).toBe("Only English");
    const emptyRows: Array<{ locale: string; title: string }> = [];
    expect(
      pickLocalizedField(emptyRows, "om", (r) => r.title, "fallback-slug")
    ).toBe("fallback-slug");
  });
});

describe("public messages i18n parity", () => {
  it("has non-empty Amharic and Afaan Oromoo strings for every English message key", () => {
    const root = process.cwd();
    const en = flattenMessages(
      JSON.parse(
        fs.readFileSync(path.join(root, "messages/en.json"), "utf8")
      ) as Record<string, unknown>
    );
    const am = flattenMessages(
      JSON.parse(
        fs.readFileSync(path.join(root, "messages/am.json"), "utf8")
      ) as Record<string, unknown>
    );
    const om = flattenMessages(
      JSON.parse(
        fs.readFileSync(path.join(root, "messages/om.json"), "utf8")
      ) as Record<string, unknown>
    );

    const enKeys = Object.keys(en);
    expect(enKeys.length).toBeGreaterThan(350);

    for (const key of enKeys) {
      expect(
        am[key]?.trim().length ?? 0,
        `Missing Amharic public message for "${key}"`
      ).toBeGreaterThan(0);
      expect(
        om[key]?.trim().length ?? 0,
        `Missing Afaan Oromoo public message for "${key}"`
      ).toBeGreaterThan(0);
    }
  });
});
