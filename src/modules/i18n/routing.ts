import { defineRouting } from "next-intl/routing";

export const locales = ["en", "am", "om"] as const;
export type AppLocale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: "en",
  localePrefix: "always",
  localeDetection: true,
});

export function getLocaleDirection(locale: AppLocale): "ltr" | "rtl" {
  void locale;
  return "ltr";
}
