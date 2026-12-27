import { db } from "@/lib/db";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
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
  const { t } = await getServerAdminI18n();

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

  const rows = items.map((p) => ({
    id: p.id,
    cells: {
      title: p.translations.find((t) => t.locale === "en")?.title ?? p.slug,
      kind: { badge: p.kind, variant: "neutral" as const },
      locales: {
        badge: `${p.translations.length}/3`,
        variant: "neutral" as const,
      },
      status: {
        // Visitors do not see a published resource with unfinished text.
        badge:
          p.status === "PUBLISHED" && !isResourceReadable(p.translations)
            ? "Hidden: text not finished"
            : p.status,
        variant:
          p.status === "PUBLISHED" ? ("wine" as const) : ("neutral" as const),
      },
    },
    editHref: `/admin/blog/${p.id}`,
    // Drafts have no public page yet.
    previewHref:
      p.status === "PUBLISHED" && isResourceReadable(p.translations)
        ? `/en/resources/${p.slug}`
        : null,
  }));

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
          { value: "ALL", label: "All Statuses" },
          { value: "DRAFT", label: "Draft" },
          { value: "PUBLISHED", label: "Published" },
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
