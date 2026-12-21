import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { parseListQuery } from "@/modules/content/pagination";
import { deleteServiceAction } from "@/modules/services/actions";
import { buttonClasses } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { AdminDataTable } from "@/components/admin/cms/AdminDataTable";

export default async function AdminServicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized } = await requireAdminPage("read", "services");
  if (!authorized) return <ForbiddenView />;

  const query = parseListQuery(
    await searchParams,
    ["order", "slug", "status"],
    "order"
  );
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
    db.service.count({ where }),
    db.service.findMany({
      where,
      orderBy: { [query.sort]: query.dir },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      include: {
        translations: true,
        category: { include: { translations: true } },
      },
    }),
  ]);

  const rows = items.map((s) => ({
    id: s.id,
    cells: {
      title: s.translations.find((t) => t.locale === "en")?.title ?? s.slug,
      category:
        s.category.translations.find((t) => t.locale === "en")?.title ??
        s.category.slug,
      locales: {
        badge: `${s.translations.length}/3`,
        variant: "neutral" as const,
      },
      status: {
        badge: s.status,
        variant:
          s.status === "PUBLISHED" ? ("wine" as const) : ("neutral" as const),
      },
    },
    editHref: `/admin/services/${s.id}`,
    previewHref: `/en/services/${s.category.slug}/${s.slug}`,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl">
            Services
          </h1>
          <p className="text-dark-espresso-muted mt-1 text-sm">
            Manage service categories, inclusions, planning steps, and FAQs.
          </p>
        </div>
        <Link
          href="/admin/services/new"
          className={buttonClasses({
            variant: "primary",
            className: "rounded-lg",
          })}
        >
          New Service
        </Link>
      </div>

      <AdminDataTable
        basePath="/admin/services"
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
          { key: "title", label: "Service" },
          { key: "category", label: "Category" },
          { key: "locales", label: "Locales" },
          { key: "status", label: "Status" },
        ]}
        onDelete={async (id) => {
          "use server";
          await deleteServiceAction(id);
        }}
        emptyTitle="No services found"
        emptyDescription="Create a service record under one of the 5 categories."
      />
    </div>
  );
}
