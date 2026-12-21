import { locales, type AppLocale } from "./routing";

export type LocalizedRecord<T = Record<string, string>> = Partial<
  Record<AppLocale, T>
>;

export interface LocalizedResult<T> {
  value: T;
  resolvedLocale: AppLocale;
  isFallback: boolean;
}

function isNonEmpty(value: unknown): boolean {
  if (typeof value === "string") return value.trim().length > 0;
  if (value && typeof value === "object") {
    return Object.values(value).some((v) => isNonEmpty(v));
  }
  return value !== null && value !== undefined;
}

/**
 * Resolves localized DB content for a target locale, falling back to English ("en")
 * when the requested locale is missing or empty.
 */
export function getLocalized<T>(
  entity: LocalizedRecord<T> | null | undefined,
  locale: AppLocale,
  fallbackLocale: AppLocale = "en"
): LocalizedResult<T | undefined> {
  if (!entity) {
    return {
      value: undefined,
      resolvedLocale: fallbackLocale,
      isFallback: true,
    };
  }

  const direct = entity[locale];
  if (isNonEmpty(direct)) {
    return { value: direct, resolvedLocale: locale, isFallback: false };
  }

  const fallback = entity[fallbackLocale];
  return {
    value: fallback,
    resolvedLocale: fallbackLocale,
    isFallback: locale !== fallbackLocale,
  };
}

export interface TranslationCompleteness {
  complete: boolean;
  missingLocales: AppLocale[];
  missingByLocale: Record<AppLocale, string[]>;
  percentage: number;
}

/**
 * Evaluates translation completeness across all supported locales (`en`, `am`, `om`)
 * for admin flagging of missing translations.
 */
export function getTranslationCompleteness(
  translations: LocalizedRecord<Record<string, unknown>> | null | undefined,
  requiredFields: string[]
): TranslationCompleteness {
  const missingByLocale: Record<AppLocale, string[]> = {
    en: [],
    am: [],
    om: [],
  };

  let totalSlots = 0;
  let filledSlots = 0;

  for (const loc of locales) {
    const entry = translations?.[loc];
    for (const field of requiredFields) {
      totalSlots += 1;
      const val = entry?.[field];
      if (isNonEmpty(val)) {
        filledSlots += 1;
      } else {
        missingByLocale[loc].push(field);
      }
    }
  }

  const missingLocales = locales.filter(
    (loc) => missingByLocale[loc].length > 0
  );

  const percentage =
    totalSlots === 0 ? 100 : Math.round((filledSlots / totalSlots) * 100);

  return {
    complete: missingLocales.length === 0,
    missingLocales,
    missingByLocale,
    percentage,
  };
}
