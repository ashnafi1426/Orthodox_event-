import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { locales } from "@/modules/i18n/routing";
import { getPublicPortfolioSlugs } from "@/modules/portfolio/public-portfolio";
import { getPublishedServiceParams } from "@/modules/services/public-services";

export const revalidate = 3600;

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
      db.blogPost
        .findMany({
          where: { status: "PUBLISHED", deletedAt: null },
          select: { slug: true, updatedAt: true },
        })
        .catch(() => []),
      db.invitationTemplate
        .findMany({
          where: { isActive: true, deletedAt: null },
          select: { slug: true, updatedAt: true },
        })
        .catch(() => []),
    ]);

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
