import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { parseListQuery } from "@/modules/content/pagination";
import { deletePortfolioProjectAction } from "@/modules/portfolio/actions";
import { buttonClasses } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { AdminDataTable } from "@/components/admin/cms/AdminDataTable";

export default async function AdminPortfolioPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized } = await requireAdminPage("read", "portfolio");
  if (!authorized) return <ForbiddenView />;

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
    db.portfolioProject.count({ where }),
    db.portfolioProject.findMany({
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
      category: p.category,
      permission: {
        badge: p.clientPermissionGranted ? "Granted" : "Missing",
        variant: p.clientPermissionGranted
          ? ("gold" as const)
          : ("neutral" as const),
      },
      status: {
        badge: p.status,
        variant:
          p.status === "PUBLISHED" ? ("wine" as const) : ("neutral" as const),
      },
    },
    editHref: `/admin/portfolio/${p.id}`,
    previewHref: `/en/portfolio/${p.slug}`,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl">
            Portfolio
          </h1>
          <p className="text-dark-espresso-muted mt-1 text-sm">
            Manage portfolio projects. Publishing requires verified client
            permission.
          </p>
        </div>
        <Link
          href="/admin/portfolio/new"
          className={buttonClasses({
            variant: "primary",
            className: "rounded-lg",
          })}
        >
          New Project
        </Link>
      </div>

      <AdminDataTable
        basePath="/admin/portfolio"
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
          { key: "title", label: "Project" },
          { key: "category", label: "Category" },
          { key: "permission", label: "Permission" },
          { key: "status", label: "Status" },
        ]}
        onDelete={async (id) => {
          "use server";
          await deletePortfolioProjectAction(id);
        }}
        emptyTitle="No portfolio projects yet"
        emptyDescription="Create a project and link gallery images."
      />
    </div>
  );
}
