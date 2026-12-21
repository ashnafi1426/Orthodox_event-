import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import {
  TeamEditorForm,
  type TeamMemberFormValues,
} from "@/components/admin/cms/TeamEditorForm";

export default async function AdminTeamEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { authorized } = await requireAdminPage("read", "pages");
  if (!authorized) return <ForbiddenView />;

  const { id } = await params;
  const mediaAssets = await db.mediaAsset.findMany({
    where: { deletedAt: null, type: "IMAGE" },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const mediaItems = mediaAssets.map((m) => ({
    id: m.id,
    url: m.url,
    caption: m.caption,
    altText: (m.altText as { en?: string; am?: string; om?: string }) ?? {},
  }));

  let initial: TeamMemberFormValues = {
    photo: "",
    order: 0,
    visible: true,
    translations: {
      en: { name: "", role: "", bio: "" },
      am: { name: "", role: "", bio: "" },
      om: { name: "", role: "", bio: "" },
    },
  };

  if (id !== "new") {
    const member = await db.teamMember.findUnique({
      where: { id },
      include: { translations: true },
    });
    if (!member || member.deletedAt) notFound();

    const getTr = (loc: "en" | "am" | "om") => {
      const tr = member.translations.find((t) => t.locale === loc);
      return {
        name: tr?.name ?? "",
        role: tr?.role ?? "",
        bio: tr?.bio ?? "",
      };
    };

    initial = {
      id: member.id,
      photo: member.photo ?? "",
      order: member.order,
      visible: member.visible,
      translations: {
        en: getTr("en"),
        am: getTr("am"),
        om: getTr("om"),
      },
    };
  }

  return (
    <div className="space-y-6">
      <h1 className="text-dark-espresso text-3xl font-medium">
        {id === "new" ? "New Team Member" : "Edit Team Member"}
      </h1>
      <TeamEditorForm initial={initial} mediaItems={mediaItems} />
    </div>
  );
}
