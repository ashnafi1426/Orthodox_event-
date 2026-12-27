import { db } from "@/lib/db";

/** Public project covers: approved photos only. A video cannot be shown as an image. */
export const PUBLIC_COVER_MEDIA = {
  deletedAt: null,
  clientApproved: true,
  type: "IMAGE" as const,
};

export interface MediaUsageLocation {
  kind: string;
  id: string;
  label: string;
}

export interface MediaUsageResult {
  inUse: boolean;
  usedIn: MediaUsageLocation[];
}

/**
 * Checks whether a MediaAsset is currently referenced by any portfolio project,
 * service, category, team member, blog post, page, invitation or site setting.
 */
export async function findMediaUsage(
  assetId: string,
  assetUrl: string,
  client: typeof db = db
): Promise<MediaUsageResult> {
  const [
    projectLinks,
    services,
    blogPosts,
    pageTranslations,
    templates,
    categories,
    team,
    embedded,
  ] = await Promise.all([
    client.projectMedia.findMany({
      where: { mediaId: assetId, project: { deletedAt: null } },
      include: { project: { select: { id: true, slug: true } } },
    }),
    client.service.findMany({
      where: {
        OR: [{ heroImage: assetUrl }, { photos: { has: assetUrl } }],
        deletedAt: null,
      },
      select: { id: true, slug: true },
    }),
    client.blogPost.findMany({
      where: { coverImage: assetUrl, deletedAt: null },
      select: { id: true, slug: true },
    }),
    client.pageTranslation.findMany({
      where: { ogImage: assetUrl, page: { deletedAt: null } },
      select: { pageId: true, locale: true, title: true },
    }),
    client.invitationTemplate.findMany({
      where: { previewImage: assetUrl, deletedAt: null },
      select: { id: true, slug: true },
    }),
    client.serviceCategory.findMany({
      where: { image: assetUrl, deletedAt: null },
      select: { id: true, slug: true },
    }),
    client.teamMember.findMany({
      where: { photo: assetUrl, deletedAt: null },
      select: { id: true },
    }),
    findEmbeddedUsage(assetUrl, client),
  ]);

  const usedIn: MediaUsageLocation[] = [
    ...projectLinks.map((link) => ({
      kind: "PortfolioProject",
      id: link.project.id,
      label: `Portfolio: ${link.project.slug}`,
    })),
    ...services.map((s) => ({
      kind: "Service",
      id: s.id,
      label: `Service: ${s.slug}`,
    })),
    ...blogPosts.map((p) => ({
      kind: "BlogPost",
      id: p.id,
      label: `Blog: ${p.slug}`,
    })),
    ...pageTranslations.map((pt) => ({
      kind: "Page",
      id: pt.pageId,
      label: `Page (${pt.locale}): ${pt.title}`,
    })),
    ...templates.map((t) => ({
      kind: "InvitationTemplate",
      id: t.id,
      label: `Template: ${t.slug}`,
    })),
    ...categories.map((c) => ({
      kind: "ServiceCategory",
      id: c.id,
      label: `Service category: ${c.slug}`,
    })),
    ...team.map((member) => ({
      kind: "TeamMember",
      id: member.id,
      label: "Team member photo",
    })),
    ...embedded,
  ];

  return {
    inUse: usedIn.length > 0,
    usedIn,
  };
}

/** Finds the address inside JSON values and rich text, where it is not a column. */
async function findEmbeddedUsage(
  assetUrl: string,
  client: typeof db
): Promise<MediaUsageLocation[]> {
  return client.$queryRaw<MediaUsageLocation[]>`
    SELECT 'SiteSetting' AS kind, id, 'Site setting: ' || key AS label
      FROM "SiteSetting" WHERE strpos(value::text, ${assetUrl}) > 0
    UNION ALL
    SELECT 'Invitation', id, 'Client invitation: ' || slug
      FROM "Invitation"
      WHERE "deletedAt" IS NULL AND strpos(data::text, ${assetUrl}) > 0
    UNION ALL
    SELECT 'BlogPost', p.id, 'Text of article: ' || p.slug
      FROM "BlogPostTranslation" t JOIN "BlogPost" p ON p.id = t."postId"
      WHERE p."deletedAt" IS NULL AND strpos(t.body::text, ${assetUrl}) > 0
    UNION ALL
    SELECT 'Page', p.id, 'Text of page: ' || p.slug
      FROM "PageTranslation" t JOIN "Page" p ON p.id = t."pageId"
      WHERE p."deletedAt" IS NULL AND strpos(t.body::text, ${assetUrl}) > 0
    UNION ALL
    SELECT 'PortfolioProject', p.id, 'Text of project: ' || p.slug
      FROM "ProjectTranslation" t JOIN "PortfolioProject" p ON p.id = t."projectId"
      WHERE p."deletedAt" IS NULL AND strpos(t.description, ${assetUrl}) > 0
    UNION ALL
    SELECT 'Service', s.id, 'Text of service: ' || s.slug
      FROM "ServiceTranslation" t JOIN "Service" s ON s.id = t."serviceId"
      WHERE s."deletedAt" IS NULL AND strpos(t.description, ${assetUrl}) > 0
  `;
}

/**
 * Enforces server-side client permission before publishing or exposing portfolio media.
 */
export function canExposePortfolioMedia(project: {
  status: string;
  clientPermissionGranted: boolean;
  deletedAt?: Date | null;
}): boolean {
  return (
    project.deletedAt == null &&
    project.status === "PUBLISHED" &&
    project.clientPermissionGranted === true
  );
}
