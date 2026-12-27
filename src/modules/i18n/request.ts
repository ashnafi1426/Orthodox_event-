import { cache } from "react";
import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { db } from "@/lib/db";
import { applyMessageOverrides, type MessageTree } from "./overrides";
import { routing } from "./routing";

/** Text edited in Admin → Languages. The site still renders if the DB is down. */
const getStoredOverrides = cache(async () => {
  try {
    const setting = await db.siteSetting.findUnique({
      where: { key: "i18n_overrides" },
    });
    return setting?.value ?? null;
  } catch {
    return null;
  }
});

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  const base = (await import(`../../../messages/${locale}.json`))
    .default as MessageTree;

  return {
    locale,
    messages: applyMessageOverrides(base, await getStoredOverrides(), locale),
  };
});
