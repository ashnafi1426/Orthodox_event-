/**
 * Pages that have a dedicated, designed route. Their key and URL are fixed;
 * staff edit the content and SEO. Any other Page record is a custom page served
 * by `[locale]/(site)/[pageSlug]`.
 */
export const BUILT_IN_PAGE_PATHS: Record<string, string> = {
  home: "",
  about: "/about",
  services: "/services",
  weddings: "/weddings",
  "orthodox-celebrations": "/orthodox-celebrations",
  portfolio: "/portfolio",
  invitations: "/invitations",
  resources: "/resources",
  contact: "/contact",
  privacy: "/privacy",
  terms: "/terms",
};

/** First URL segments that a custom page may not take over. */
export const RESERVED_PAGE_SLUGS = new Set<string>([
  ...Object.values(BUILT_IN_PAGE_PATHS)
    .map((p) => p.replace(/^\//, ""))
    .filter(Boolean),
  "home",
  "invite",
  "design-system",
  "admin",
  "api",
  "i",
  "opengraph-image",
]);

export function isBuiltInPageKey(key: string): boolean {
  return Object.prototype.hasOwnProperty.call(BUILT_IN_PAGE_PATHS, key);
}

export function publicPathForPage(page: { key: string; slug: string }): string {
  return isBuiltInPageKey(page.key)
    ? (BUILT_IN_PAGE_PATHS[page.key] ?? "")
    : `/${page.slug}`;
}
