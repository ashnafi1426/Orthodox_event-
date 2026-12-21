import { db } from "@/lib/db";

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
 * service, blog post, page, or invitation template.
 */
export async function findMediaUsage(
  assetId: string,
  assetUrl: string,
  client: typeof db = db
): Promise<MediaUsageResult> {
  const [projectLinks, services, blogPosts, pageTranslations, templates] =
    await Promise.all([
      client.projectMedia.findMany({
        where: { mediaId: assetId, project: { deletedAt: null } },
        include: { project: { select: { id: true, slug: true } } },
      }),
      client.service.findMany({
        where: { heroImage: assetUrl, deletedAt: null },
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
  ];

  return {
    inUse: usedIn.length > 0,
    usedIn,
  };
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
