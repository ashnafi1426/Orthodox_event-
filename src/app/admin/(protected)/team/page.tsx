import Link from "next/link";
import { db } from "@/lib/db";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
import { requireAdminPage } from "@/modules/auth/guard";
import { parseListQuery } from "@/modules/content/pagination";
import { deleteTeamMemberAction } from "@/modules/content/team-actions";
import { buttonClasses } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { AdminDataTable } from "@/components/admin/cms/AdminDataTable";

export default async function AdminTeamPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized } = await requireAdminPage("read", "pages");
  if (!authorized) return <ForbiddenView />;
  const { t } = await getServerAdminI18n();

  const query = parseListQuery(
    await searchParams,
    ["order", "createdAt"],
    "order"
  );
  const where = { deletedAt: null };

  const [total, items] = await Promise.all([
    db.teamMember.count({ where }),
    db.teamMember.findMany({
      where,
      orderBy: { [query.sort]: query.dir },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      include: { translations: true },
    }),
  ]);

  const rows = items.map((m) => {
    const en = m.translations.find((t) => t.locale === "en");
    return {
      id: m.id,
      cells: {
        name: en?.name ?? "Unnamed",
        role: en?.role ?? "",
        visible: {
          badge: m.visible ? "Visible" : "Hidden",
          variant: m.visible ? ("wine" as const) : ("neutral" as const),
        },
      },
      editHref: `/admin/team/${m.id}`,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl">
            {t("team.title", "Team")}
          </h1>
          <p className="text-dark-espresso-muted mt-1 text-sm">
            {t("team.subtitle", "Manage team members displayed on the About Us page.")}
          </p>
        </div>
        <Link
          href="/admin/team/new"
          className={buttonClasses({
            variant: "primary",
            className: "rounded-lg",
          })}
        >
          {t("team.new", "New Team Member")}
        </Link>
      </div>

      <AdminDataTable
        basePath="/admin/team"
        rows={rows}
        total={total}
        page={query.page}
        pageSize={query.pageSize}
        q={query.q}
        columns={[
          { key: "name", label: "Name" },
          { key: "role", label: "Role" },
          { key: "visible", label: "Visibility" },
        ]}
        onDelete={async (id) => {
          "use server";
          await deleteTeamMemberAction(id);
        }}
        emptyTitle={t("team.emptyTitle", "No team members yet")}
        emptyDescription="Add team members to display them on the About Us page."
      />
    </div>
  );
}
