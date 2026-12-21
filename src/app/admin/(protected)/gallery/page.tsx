import { db } from "@/lib/db";
import { hasDbPermission, requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import {
  GalleryManager,
  type MediaAssetRow,
} from "@/components/admin/GalleryManager";

export default async function AdminGalleryPage() {
  const { authorized, user } = await requireAdminPage("read", "gallery");
  if (!authorized) {
    return <ForbiddenView />;
  }

  const [assets, canApproveClient, canDelete] = await Promise.all([
    db.mediaAsset.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
    }),
    hasDbPermission(user, "gallery", "APPROVE_CLIENT"),
    hasDbPermission(user, "gallery", "DELETE"),
  ]);

  const rows: MediaAssetRow[] = assets.map((a) => ({
    id: a.id,
    type: a.type,
    provider: a.provider,
    publicId: a.publicId,
    url: a.url,
    width: a.width,
    height: a.height,
    altText: (a.altText as { en?: string; am?: string; om?: string }) ?? {},
    caption: a.caption,
    folder: a.folder,
    tags: a.tags,
    clientApproved: a.clientApproved,
    focalX: a.focalX,
    focalY: a.focalY,
    mimeType: a.mimeType,
    size: a.size,
    createdAt: a.createdAt.toISOString(),
  }));

  return (
    <GalleryManager
      assets={rows}
      canApproveClient={canApproveClient}
      canDelete={canDelete}
    />
  );
}
