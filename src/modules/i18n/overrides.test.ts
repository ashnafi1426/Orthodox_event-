import { describe, expect, it } from "vitest";
import en from "../../../messages/en.json";
import am from "../../../messages/am.json";
import om from "../../../messages/om.json";
import {
  applyMessageOverrides,
  flattenMessages,
  isSafeOverride,
  messagePlaceholders,
} from "./overrides";

describe("Website text overrides", () => {
  const messages = { nav: { home: "Home" }, footer: { copy: "© {year}" } };

  it("replaces known texts and ignores unknown or unsafe ones", () => {
    const result = applyMessageOverrides(
      messages,
      {
        en: {
          "nav.home": "Start",
          "footer.copy": "No year",
          "nav.unknown": "x",
        },
        am: { "nav.home": "መነሻ" },
      },
      "en"
    );
    expect(result).toEqual({
      nav: { home: "Start" },
      footer: { copy: "© {year}" },
    });
  });

  it("refuses HTML, loose braces and empty text", () => {
    expect(isSafeOverride("Hi", "<b>Hi</b>")).toBe(false);
    expect(isSafeOverride("Hi", "Hi {")).toBe(false);
    expect(isSafeOverride("Hi", "  ")).toBe(false);
    expect(isSafeOverride("{n} left", "Only {n}")).toBe(true);
  });
});

describe("Message files", () => {
  const files = { en, am, om };
  const base = flattenMessages(en);

  it.each(["en", "am", "om"] as const)(
    "%s has every key, the same placeholders and no draft text",
    (locale) => {
      const flat = flattenMessages(files[locale]);
      expect(Object.keys(flat).sort()).toEqual(Object.keys(base).sort());
      for (const [key, text] of Object.entries(flat)) {
        expect(text, key).not.toContain("[PLACEHOLDER");
        expect(messagePlaceholders(text), key).toEqual(
          messagePlaceholders(base[key]!)
        );
      }
    }
  );
});
