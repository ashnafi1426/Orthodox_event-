import { db } from "@/lib/db";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
import { pickLocalizedField } from "@/lib/admin-i18n";
import { requireAdminPage } from "@/modules/auth/guard";
import { parseListQuery } from "@/modules/content/pagination";
import { deleteTeamMemberAction } from "@/modules/content/team-actions";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { TeamTableWithModal } from "@/components/admin/cms/TeamTableWithModal";

export default async function AdminTeamPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized } = await requireAdminPage("read", "pages");
  if (!authorized) return <ForbiddenView />;
  const { locale, t } = await getServerAdminI18n();

  const query = parseListQuery(
    await searchParams,
    ["order", "createdAt"],
    "order"
  );
  const where = { deletedAt: null };

  const [total, items, mediaRaw] = await Promise.all([
    db.teamMember.count({ where }),
    db.teamMember.findMany({
      where,
      orderBy: { [query.sort]: query.dir },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      include: { translations: true },
    }),
    db.mediaAsset.findMany({
      where: { deletedAt: null, type: "IMAGE" },
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
  ]);

  const mediaItems = mediaRaw.map((m) => ({
    id: m.id,
    url: m.url,
    caption: m.caption,
    altText: (m.altText as { en?: string; am?: string; om?: string }) ?? {},
  }));

  const rows = items.map((m) => {
    const localizedName = pickLocalizedField(
      m.translations,
      locale,
      (x) => x.name,
      "Unnamed"
    );
    const localizedRole = pickLocalizedField(
      m.translations,
      locale,
      (x) => x.role,
      ""
    );
    return {
      id: m.id,
      cells: {
        name: localizedName,
        role: localizedRole,
        visible: {
          badge: m.visible ? "Visible" : "Hidden",
          variant: m.visible ? ("wine" as const) : ("neutral" as const),
        },
      },
      editHref: `/admin/team/${m.id}`,
      viewSummary: {
        title: localizedName,
        subtitle: `${localizedRole || "Team Member"} · ${m.visible ? "Visible" : "Hidden"}`,
        fields: [
          {
            label: "English",
            value: m.translations.find((tr) => tr.locale === "en")?.name || "—",
          },
          {
            label: "አማርኛ",
            value: m.translations.find((tr) => tr.locale === "am")?.name || "—",
          },
          {
            label: "Afaan Oromoo",
            value: m.translations.find((tr) => tr.locale === "om")?.name || "—",
          },
          { label: "Role", value: localizedRole || "—" },
          { label: "Visibility", value: m.visible ? "Visible" : "Hidden" },
        ],
      },
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl">
          {t("team.title", "Team")}
        </h1>
        <p className="text-dark-espresso-muted mt-1 text-sm">
          {t(
            "team.subtitle",
            "Manage team members displayed on the About Us page."
          )}
        </p>
      </div>

      <TeamTableWithModal
        mediaItems={mediaItems}
        tableProps={{
          basePath: "/admin/team",
          rows,
          total,
          page: query.page,
          pageSize: query.pageSize,
          q: query.q,
          createLabel: t("team.new", "New Team Member"),
          columns: [
            { key: "name", label: "Name" },
            { key: "role", label: "Role" },
            { key: "visible", label: "Visibility" },
          ],
          onDelete: async (id) => {
            "use server";
            await deleteTeamMemberAction(id);
          },
          emptyTitle: t("team.emptyTitle", "No team members yet"),
          emptyDescription:
            "Add team members to display them on the About Us page.",
        }}
      />
    </div>
  );
}
