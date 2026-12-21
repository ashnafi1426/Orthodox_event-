import fs from "node:fs/promises";
import path from "node:path";
import { db } from "@/lib/db";

export interface ReadinessIssue {
  category: string;
  severity: "blocker" | "warning";
  title: string;
  detail: string;
  adminHref: string;
}

export interface LaunchReadinessReport {
  checkedAt: string;
  blockers: number;
  warnings: number;
  issues: ReadinessIssue[];
}

const STATIC_PUBLIC_PATHS = new Set([
  "",
  "/",
  "/about",
  "/services",
  "/weddings",
  "/orthodox-celebrations",
  "/portfolio",
  "/invitations",
  "/resources",
  "/contact",
  "/privacy",
  "/terms",
]);

export function findBrokenInternalLinks(
  htmlSnippets: Array<{ source: string; html: string; adminHref: string }>,
  validDynamicPaths: Set<string>
): ReadinessIssue[] {
  const issues: ReadinessIssue[] = [];
  const hrefRegex = /href=["'](\/[^"'#?]+)(?:[?#][^"']*)?["']/gi;

  for (const item of htmlSnippets) {
    let match: RegExpExecArray | null;
    while ((match = hrefRegex.exec(item.html)) !== null) {
      const rawPath = match[1] ?? "";
      const stripped = rawPath.replace(/^\/(en|am|om)(?=\/|$)/, "") || "/";
      if (
        !STATIC_PUBLIC_PATHS.has(stripped) &&
        !validDynamicPaths.has(stripped) &&
        !stripped.startsWith("/api/")
      ) {
        issues.push({
          category: "Broken Internal Links",
          severity: "warning",
          title: `Unrecognized internal link in ${item.source}`,
          detail: `Link target "${rawPath}" does not match a known public route.`,
          adminHref: item.adminHref,
        });
      }
    }
  }

  return issues;
}

function scanJsonForPlaceholder(val: unknown): boolean {
  if (typeof val === "string") {
    return val.includes("[PLACEHOLDER");
  }
  if (Array.isArray(val)) {
    return val.some(scanJsonForPlaceholder);
  }
  if (val && typeof val === "object") {
    return Object.values(val).some(scanJsonForPlaceholder);
  }
  return false;
}

export async function runLaunchReadinessAudit(): Promise<LaunchReadinessReport> {
  const issues: ReadinessIssue[] = [];

  const [
    pages,
    services,
    projects,
    posts,
    media,
    testimonials,
    settings,
    templates,
  ] = await Promise.all([
    db.page.findMany({
      where: { deletedAt: null },
      include: { translations: true },
    }),
    db.service.findMany({
      where: { deletedAt: null },
      include: { translations: true, category: true },
    }),
    db.portfolioProject.findMany({
      where: { deletedAt: null },
      include: { translations: true },
    }),
    db.blogPost.findMany({
      where: { deletedAt: null },
      include: { translations: true },
    }),
    db.mediaAsset.findMany({ where: { deletedAt: null } }),
    db.testimonial.findMany({
      where: { deletedAt: null },
      include: { translations: true },
    }),
    db.siteSetting.findMany(),
    db.invitationTemplate.findMany({
      where: { deletedAt: null },
      include: { translations: true },
    }),
  ]);

  // 1. Pages unpublished/empty, missing SEO/OG, missing am/om, placeholders
  for (const p of pages) {
    if (p.status !== "PUBLISHED") {
      issues.push({
        category: "Pages",
        severity: "warning",
        title: `Page "${p.key}" is ${p.status}`,
        detail: "Publish when copy is finalized.",
        adminHref: `/admin/pages/${p.id}`,
      });
    }
    const en = p.translations.find((t) => t.locale === "en");
    const hasAm = p.translations.some(
      (t) => t.locale === "am" && t.title.trim()
    );
    const hasOm = p.translations.some(
      (t) => t.locale === "om" && t.title.trim()
    );
    if (!hasAm || !hasOm) {
      issues.push({
        category: "Translations",
        severity: "warning",
        title: `Page "${p.key}" missing ${!hasAm ? "am" : ""}${!hasAm && !hasOm ? "/" : ""}${!hasOm ? "om" : ""}`,
        detail: "Add Amharic and Afaan Oromo translations.",
        adminHref: `/admin/pages/${p.id}`,
      });
    }
    if (!en?.seoTitle || !en?.seoDescription) {
      issues.push({
        category: "SEO",
        severity: "warning",
        title: `Page "${p.key}" missing SEO title or description`,
        detail: "Fill English SEO metadata in the page editor.",
        adminHref: `/admin/pages/${p.id}`,
      });
    }
    if (!en?.ogImage) {
      issues.push({
        category: "SEO",
        severity: "warning",
        title: `Page "${p.key}" missing custom OG image`,
        detail: "Per-locale fallback OG image will be used until uploaded.",
        adminHref: `/admin/pages/${p.id}`,
      });
    }
    if (
      p.translations.some(
        (t) => scanJsonForPlaceholder(t.body) || scanJsonForPlaceholder(t.title)
      )
    ) {
      issues.push({
        category: "Placeholders",
        severity: "blocker",
        title: `Page "${p.key}" contains [PLACEHOLDER] text`,
        detail: "Replace placeholder copy before launch.",
        adminHref: `/admin/pages/${p.id}`,
      });
    }
  }

  // 2. Services without photos, missing am/om, placeholders
  for (const s of services) {
    if (!s.heroImage) {
      issues.push({
        category: "Services",
        severity: "warning",
        title: `Service "${s.slug}" has no hero image`,
        detail: "Upload or select a service photo.",
        adminHref: `/admin/services/${s.id}`,
      });
    }
    const hasAm = s.translations.some(
      (t) => t.locale === "am" && t.title.trim()
    );
    const hasOm = s.translations.some(
      (t) => t.locale === "om" && t.title.trim()
    );
    if (!hasAm || !hasOm) {
      issues.push({
        category: "Translations",
        severity: "warning",
        title: `Service "${s.slug}" missing ${!hasAm ? "am" : ""}${!hasAm && !hasOm ? "/" : ""}${!hasOm ? "om" : ""}`,
        detail: "Complete service translations.",
        adminHref: `/admin/services/${s.id}`,
      });
    }
    if (
      s.translations.some(
        (t) =>
          scanJsonForPlaceholder(t.description) ||
          scanJsonForPlaceholder(t.summary)
      )
    ) {
      issues.push({
        category: "Placeholders",
        severity: "blocker",
        title: `Service "${s.slug}" contains [PLACEHOLDER] text`,
        detail: "Replace placeholder copy.",
        adminHref: `/admin/services/${s.id}`,
      });
    }
  }

  // 3. Portfolio projects missing client permission
  for (const proj of projects) {
    if (!proj.clientPermissionGranted) {
      issues.push({
        category: "Portfolio Permissions",
        severity: proj.status === "PUBLISHED" ? "blocker" : "warning",
        title: `Project "${proj.slug}" lacks clientPermissionGranted`,
        detail:
          "Obtain and record explicit client permission before publishing.",
        adminHref: `/admin/portfolio/${proj.id}`,
      });
    }
  }

  // 4. Media missing alt text
  for (const m of media) {
    const alt = (m.altText ?? {}) as Record<string, string>;
    if (!alt.en?.trim() || !alt.am?.trim() || !alt.om?.trim()) {
      issues.push({
        category: "Media Alt Text",
        severity: "warning",
        title: `Media "${m.publicId}" missing alt text`,
        detail: "Provide alt text in en, am, and om.",
        adminHref: "/admin/gallery",
      });
    }
  }

  // 5. Testimonials not consented
  for (const tm of testimonials) {
    if (!tm.consentGiven) {
      issues.push({
        category: "Testimonials",
        severity: "blocker",
        title: `Testimonial by "${tm.authorName}" lacks consentGiven`,
        detail: "Verify client consent before approving.",
        adminHref: `/admin/testimonials/${tm.id}`,
      });
    }
  }

  // 6. Contact & SEO settings
  const contactSetting = settings.find((s) => s.key === "contact")?.value as
    Record<string, string> | undefined;
  if (!contactSetting || scanJsonForPlaceholder(contactSetting)) {
    issues.push({
      category: "Settings",
      severity: "blocker",
      title: "Contact settings missing or contain [PLACEHOLDER]",
      detail: "Set real phone, email, WhatsApp, and address in Settings.",
      adminHref: "/admin/settings",
    });
  }

  // 7. Blog/Resources placeholders & broken internal links
  const validDynamicPaths = new Set<string>([
    ...services
      .filter((s) => s.status === "PUBLISHED")
      .map((s) => `/services/${s.category.slug}/${s.slug}`),
    ...projects
      .filter((p) => p.status === "PUBLISHED" && p.clientPermissionGranted)
      .map((p) => `/portfolio/${p.slug}`),
    ...posts
      .filter((p) => p.status === "PUBLISHED")
      .map((p) => `/resources/${p.slug}`),
    ...templates.filter((t) => t.isActive).map((t) => `/invitations/${t.slug}`),
  ]);

  const htmlSnippets: Array<{
    source: string;
    html: string;
    adminHref: string;
  }> = [];
  for (const post of posts) {
    if (post.translations.some((t) => scanJsonForPlaceholder(t.body))) {
      issues.push({
        category: "Placeholders",
        severity: "blocker",
        title: `Resource "${post.slug}" contains [PLACEHOLDER] text`,
        detail: "Replace draft resource body before launch.",
        adminHref: `/admin/blog/${post.id}`,
      });
    }
    for (const tr of post.translations) {
      const htmlStr =
        typeof tr.body === "string"
          ? tr.body
          : ((tr.body as { html?: string } | null)?.html ?? "");
      htmlSnippets.push({
        source: `Resource ${post.slug} (${tr.locale})`,
        html: htmlStr,
        adminHref: `/admin/blog/${post.id}`,
      });
    }
  }

  issues.push(...findBrokenInternalLinks(htmlSnippets, validDynamicPaths));

  // 8. Scan messages/*.json for [PLACEHOLDER
  for (const loc of ["en", "am", "om"] as const) {
    try {
      const msgPath = path.join(process.cwd(), "messages", `${loc}.json`);
      const raw = await fs.readFile(msgPath, "utf8");
      if (raw.includes("[PLACEHOLDER")) {
        issues.push({
          category: "Placeholders",
          severity: "blocker",
          title: `messages/${loc}.json contains [PLACEHOLDER] strings`,
          detail: "Replace remaining UI placeholders in messages JSON.",
          adminHref: "/admin/languages",
        });
      }
    } catch {
      // ignore if missing in isolated test env
    }
  }

  const blockers = issues.filter((i) => i.severity === "blocker").length;
  const warnings = issues.filter((i) => i.severity === "warning").length;

  return {
    checkedAt: new Date().toISOString(),
    blockers,
    warnings,
    issues,
  };
}
