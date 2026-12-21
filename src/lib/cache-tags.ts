import { revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  pages: "content:pages",
  services: "content:services",
  portfolio: "content:portfolio",
  blog: "content:blog",
  testimonials: "content:testimonials",
  invitations: "content:invitations",
  settings: "content:settings",
} as const;

export type ContentCacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

export function revalidateContentTag(tag: ContentCacheTag): void {
  try {
    revalidateTag(tag, "max");
  } catch {
    // Safe no-op outside Next.js request context (e.g., unit tests)
  }
}
