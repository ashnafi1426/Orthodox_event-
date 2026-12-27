export const PLACEHOLDER_MARK = "[PLACEHOLDER";

/**
 * True only for real, publishable text. Draft copy tagged `[PLACEHOLDER …]`
 * must never be shown to visitors.
 */
export function isRealText(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    !value.includes(PLACEHOLDER_MARK)
  );
}

/** Returns the trimmed value when it is real text, otherwise an empty string. */
export function realTextOrEmpty(value: unknown): string {
  return isRealText(value) ? value.trim() : "";
}

/** Returns a safe absolute http(s) URL, or null when the value is not one. */
export function toExternalUrl(value: unknown): string | null {
  if (!isRealText(value)) return null;
  const raw = value.trim();
  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.hostname.includes(".") ? url.toString() : null;
  } catch {
    return null;
  }
}
