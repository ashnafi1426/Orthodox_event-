import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { InvitationTemplateEditor } from "@/components/admin/invitations/InvitationTemplateEditor";

export const dynamic = "force-dynamic";

export default async function NewInvitationTemplatePage() {
  const { authorized } = await requireAdminPage(
    "create",
    "invitation_templates"
  );
  if (!authorized) return <ForbiddenView />;

  const [categories, mediaAssets] = await Promise.all([
    db.invitationCategory.findMany({
      where: { deletedAt: null },
      orderBy: { order: "asc" },
      include: { translations: true },
    }),
    db.mediaAsset.findMany({
      where: { deletedAt: null, type: "IMAGE" },
      orderBy: { createdAt: "desc" },
      take: 48,
    }),
  ]);

  const mediaItems = mediaAssets.map((m) => ({
    id: m.id,
    url: m.url,
    caption: m.caption,
    altText: (m.altText as { en?: string; am?: string; om?: string }) ?? {},
  }));

  const categoryOptions = categories.map((cat) => ({
    id: cat.id,
    slug: cat.slug,
    title: cat.translations.find((t) => t.locale === "en")?.title ?? cat.slug,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-dark-espresso text-2xl font-semibold">
          New Invitation Template
        </h1>
        <Link
          href="/admin/invitations?tab=templates"
          className="text-royal-wine text-sm font-medium hover:underline"
        >
          Back to Templates
        </Link>
      </div>

      <InvitationTemplateEditor
        categories={categoryOptions}
        mediaItems={mediaItems}
      />
    </div>
  );
}
