import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import type { AppLocale } from "@/modules/i18n/routing";
import { parseLayoutConfig } from "@/modules/invitations/layout";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { InvitationTemplateEditor } from "@/components/admin/invitations/InvitationTemplateEditor";

export const dynamic = "force-dynamic";

export default async function EditInvitationTemplatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { authorized } = await requireAdminPage(
    "update",
    "invitation_templates"
  );
  if (!authorized) return <ForbiddenView />;
  const { id } = await params;

  const [tpl, categories, mediaAssets] = await Promise.all([
    db.invitationTemplate.findUnique({
      where: { id },
      include: { translations: true },
    }),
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

  if (!tpl || tpl.deletedAt) {
    notFound();
  }

  const categoryOptions = categories.map((cat) => ({
    id: cat.id,
    slug: cat.slug,
    title: cat.translations.find((t) => t.locale === "en")?.title ?? cat.slug,
  }));

  const mapLoc = (loc: AppLocale) => {
    const found = tpl.translations.find((t) => t.locale === loc);
    return {
      title: found?.title ?? "",
      description: found?.description ?? "",
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-dark-espresso text-2xl font-semibold">
          Edit Template: {tpl.slug}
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
        initial={{
          id: tpl.id,
          categoryId: tpl.categoryId,
          slug: tpl.slug,
          previewImage: tpl.previewImage,
          supportedLocales: tpl.supportedLocales as AppLocale[],
          styleTags: tpl.styleTags,
          layoutConfig: parseLayoutConfig(tpl.layoutConfig),
          isActive: tpl.isActive,
          order: tpl.order,
          translations: {
            en: mapLoc("en"),
            am: mapLoc("am"),
            om: mapLoc("om"),
          },
        }}
      />
    </div>
  );
}
