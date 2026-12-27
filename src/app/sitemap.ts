import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { getCmsPage, getCustomPageSlugs } from "@/modules/content/public-pages";
import { getPublicResourceSlugs } from "@/modules/content/public-resources";
import { locales } from "@/modules/i18n/routing";
import { getPublicPortfolioSlugs } from "@/modules/portfolio/public-portfolio";
import { getPublishedServiceParams } from "@/modules/services/public-services";

export const dynamic = "force-dynamic";

const STATIC_PATHS = [
  "",
  "/about",
  "/services",
  "/weddings",
  "/orthodox-celebrations",
  "/portfolio",
  "/invitations",
  "/resources",
  "/contact",
];

const LEGAL_PAGE_KEYS = ["privacy", "terms"] as const;

function buildAlternates(baseUrl: string, path: string) {
  const languages: Record<string, string> = {};
  for (const loc of locales) {
    languages[loc] = `${baseUrl}/${loc}${path}`;
  }
  languages["x-default"] = `${baseUrl}/en${path}`;
  return { languages };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");

  const [services, portfolioSlugs, blogPosts, invitationTemplates] =
    await Promise.all([
      getPublishedServiceParams().catch(() => []),
      getPublicPortfolioSlugs().catch(() => []),
      getPublicResourceSlugs().catch(() => []),
      db.invitationTemplate
        .findMany({
          where: { isActive: true, deletedAt: null },
          select: { slug: true, updatedAt: true },
        })
        .catch(() => []),
    ]);

  const customPages = await getCustomPageSlugs().catch(() => []);
  const legalPaths: string[] = [];
  for (const key of LEGAL_PAGE_KEYS) {
    if ((await getCmsPage(key, "en"))?.html) legalPaths.push(`/${key}`);
  }

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const p of STATIC_PATHS) {
      entries.push({
        url: `${baseUrl}/${locale}${p}`,
        alternates: buildAlternates(baseUrl, p),
        changeFrequency: p === "" ? "weekly" : "monthly",
        priority: p === "" ? 1.0 : 0.8,
      });
    }
    for (const p of legalPaths) {
      entries.push({
        url: `${baseUrl}/${locale}${p}`,
        alternates: buildAlternates(baseUrl, p),
        changeFrequency: "yearly",
        priority: 0.3,
      });
    }
    for (const page of customPages) {
      const path = `/${page.slug}`;
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        lastModified: page.updatedAt,
        alternates: buildAlternates(baseUrl, path),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
    for (const svc of services) {
      const path = `/services/${svc.category}/${svc.slug}`;
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        alternates: buildAlternates(baseUrl, path),
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
    for (const slug of portfolioSlugs) {
      const path = `/portfolio/${slug}`;
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        alternates: buildAlternates(baseUrl, path),
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
    for (const post of blogPosts) {
      const path = `/resources/${post.slug}`;
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        lastModified: post.updatedAt,
        alternates: buildAlternates(baseUrl, path),
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
    for (const tpl of invitationTemplates) {
      const path = `/invitations/${tpl.slug}`;
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        lastModified: tpl.updatedAt,
        alternates: buildAlternates(baseUrl, path),
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  return entries;
}
