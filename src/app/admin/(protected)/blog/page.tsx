import { db } from "@/lib/db";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
import { pickLocalizedField } from "@/lib/admin-i18n";
import { requireAdminPage } from "@/modules/auth/guard";
import { parseListQuery } from "@/modules/content/pagination";
import { isResourceReadable } from "@/modules/content/public-resources";
import { deleteBlogPostAction } from "@/modules/content/actions";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { RoleDashboardHeaderCard } from "@/components/admin/DashboardRolePrimitives";
import { AdminDataTable } from "@/components/admin/cms/AdminDataTable";

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized } = await requireAdminPage("read", "blog");
  if (!authorized) return <ForbiddenView />;
  const { locale, t } = await getServerAdminI18n();

  const query = parseListQuery(await searchParams, [
    "slug",
    "status",
    "updatedAt",
  ]);
  const where = {
    deletedAt: null,
    ...(query.status !== "ALL" &&
    (query.status === "DRAFT" || query.status === "PUBLISHED")
      ? { status: query.status as "DRAFT" | "PUBLISHED" }
      : {}),
    ...(query.q
      ? {
          OR: [
            { slug: { contains: query.q, mode: "insensitive" as const } },
            {
              translations: {
                some: {
                  title: { contains: query.q, mode: "insensitive" as const },
                },
              },
            },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    db.blogPost.count({ where }),
    db.blogPost.findMany({
      where,
      orderBy: { [query.sort]: query.dir },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      include: { translations: true },
    }),
  ]);

  const rows = items.map((p) => {
    const localizedTitle = pickLocalizedField(
      p.translations,
      locale,
      (x) => x.title,
      p.slug
    );
    const publicUrl =
      p.status === "PUBLISHED" && isResourceReadable(p.translations)
        ? `/${locale}/resources/${p.slug}`
        : null;

    return {
      id: p.id,
      cells: {
        title: localizedTitle,
        kind: { badge: p.kind, variant: "neutral" as const },
        locales: {
          badge: `${p.translations.length}/3`,
          variant: "neutral" as const,
        },
        status: {
          badge:
            p.status === "PUBLISHED" && !isResourceReadable(p.translations)
              ? "Hidden: text not finished"
              : p.status,
          variant:
            p.status === "PUBLISHED" ? ("wine" as const) : ("neutral" as const),
        },
      },
      editHref: `/admin/blog/${p.id}`,
      previewHref: publicUrl,
      viewSummary: {
        title: localizedTitle,
        subtitle: `${p.kind} · ${p.status}`,
        publicUrl,
        fields: [
          {
            label: "English",
            value:
              p.translations.find((tr) => tr.locale === "en")?.title || "—",
          },
          {
            label: "አማርኛ",
            value:
              p.translations.find((tr) => tr.locale === "am")?.title || "—",
          },
          {
            label: "Afaan Oromoo",
            value:
              p.translations.find((tr) => tr.locale === "om")?.title || "—",
          },
          {
            label: t("common.locales", "Locales"),
            value: `${p.translations.length}/3`,
          },
          { label: t("common.status", "Status"), value: p.status },
        ],
      },
    };
  });

  return (
    <div className="space-y-6">
      <RoleDashboardHeaderCard
        title={t("blog.title", "Blog & Resources")}
        roleBadge="Content"
        subtitle={t(
          "blog.subtitle",
          "Manage articles, planning guides, checklists, and FAQs."
        )}
      />

      <AdminDataTable
        basePath="/admin/blog"
        createHref="/admin/blog/new"
        createLabel={t("blog.new", "New Resource")}
        rows={rows}
        total={total}
        page={query.page}
        pageSize={query.pageSize}
        q={query.q}
        statusFilter={query.status}
        statusOptions={[
          { value: "ALL", label: t("table.allStatuses", "All Statuses") },
          { value: "DRAFT", label: t("common.draft", "Draft") },
          { value: "PUBLISHED", label: t("common.published", "Published") },
        ]}
        columns={[
          { key: "title", label: t("common.title", "Title") },
          { key: "kind", label: t("common.category", "Kind") },
          { key: "locales", label: t("common.locales", "Locales") },
          { key: "status", label: t("common.status", "Status") },
        ]}
        onDelete={async (id) => {
          "use server";
          await deleteBlogPostAction(id);
        }}
        emptyTitle={t("blog.emptyTitle", "No resources yet")}
        emptyDescription="Create articles, guides, checklists, or FAQs."
      />
    </div>
  );
}
