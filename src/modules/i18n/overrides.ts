import type { AppLocale } from "./routing";

export type MessageTree = { [key: string]: string | MessageTree };

/** Flattens nested messages to `namespace.key` → text. */
export function flattenMessages(
  tree: unknown,
  prefix = ""
): Record<string, string> {
  const out: Record<string, string> = {};
  if (!tree || typeof tree !== "object" || Array.isArray(tree)) return out;
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") out[path] = value;
    else Object.assign(out, flattenMessages(value, path));
  }
  return out;
}

/** Placeholders such as `{year}` that the code fills in at runtime. */
export function messagePlaceholders(text: string): string[] {
  return [...new Set(text.match(/\{\s*\w+\s*\}/g) ?? [])]
    .map((p) => p.replace(/[{}\s]/g, ""))
    .sort();
}

/**
 * An override is safe only if it is non-empty plain text with exactly the same
 * placeholders as the original. Anything else could break the page.
 */
export function isSafeOverride(original: string, override: unknown): boolean {
  if (typeof override !== "string" || !override.trim()) return false;
  if (/[<>]/.test(override)) return false;
  const withoutPlaceholders = override.replace(/\{\s*\w+\s*\}/g, "");
  if (/[{}]/.test(withoutPlaceholders)) return false;
  return (
    messagePlaceholders(original).join() ===
    messagePlaceholders(override).join()
  );
}

/** Applies stored overrides to known text keys and ignores everything else. */
export function applyMessageOverrides(
  messages: MessageTree,
  overrides: unknown,
  locale: AppLocale
): MessageTree {
  const flat = flattenMessages(
    (overrides as Partial<Record<AppLocale, unknown>> | null)?.[locale]
  );
  if (Object.keys(flat).length === 0) return messages;

  const visit = (tree: MessageTree, prefix: string): MessageTree => {
    const next: MessageTree = {};
    for (const [key, value] of Object.entries(tree)) {
      const path = prefix ? `${prefix}.${key}` : key;
      if (typeof value !== "string") {
        next[key] = visit(value, path);
      } else {
        next[key] = isSafeOverride(value, flat[path]) ? flat[path]! : value;
      }
    }
    return next;
  };
  return visit(messages, "");
}
