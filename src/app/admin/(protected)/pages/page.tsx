import Link from "next/link";
import { db } from "@/lib/db";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
import { requireAdminPage } from "@/modules/auth/guard";
import { parseListQuery } from "@/modules/content/pagination";
import { deletePageAction } from "@/modules/content/actions";
import {
  isBuiltInPageKey,
  publicPathForPage,
} from "@/modules/content/page-keys";
import { buttonClasses } from "@/components/ui/Button";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { AdminDataTable } from "@/components/admin/cms/AdminDataTable";

export default async function AdminPagesListPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized } = await requireAdminPage("read", "pages");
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
            { key: { contains: query.q, mode: "insensitive" as const } },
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
    db.page.count({ where }),
    db.page.findMany({
      where,
      orderBy: { [query.sort]: query.dir },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      include: { translations: true },
    }),
  ]);

  const rows = items.map((p) => {
    const enTitle =
      p.translations.find((t) => t.locale === "en")?.title ?? p.key;
    return {
      id: p.id,
      cells: {
        title: enTitle,
        slug: `/${p.slug}`,
        locales: {
          badge: `${p.translations.length}/3`,
          variant: "neutral" as const,
        },
        status: {
          badge: p.status,
          variant:
            p.status === "PUBLISHED" ? ("wine" as const) : ("neutral" as const),
        },
      },
      editHref: `/admin/pages/${p.id}`,
      previewHref:
        p.status === "PUBLISHED" || isBuiltInPageKey(p.key)
          ? `/en${publicPathForPage(p)}`
          : null,
      canDelete: !isBuiltInPageKey(p.key),
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl">
            {t("pages.title", "Pages")}
          </h1>
          <p className="text-dark-espresso-muted mt-1 text-sm">
            {t(
              "pages.subtitle",
              "Manage public page copy, headings, and multilingual translations."
            )}
          </p>
        </div>
        <Link
          href="/admin/pages/new"
          className={buttonClasses({
            variant: "primary",
            className: "rounded-lg",
          })}
        >
          {t("pages.new", "New Page")}
        </Link>
      </div>

      <AdminDataTable
        basePath="/admin/pages"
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
          { key: "slug", label: t("common.slug", "Slug") },
          { key: "locales", label: t("common.locales", "Locales") },
          { key: "status", label: t("common.status", "Status") },
        ]}
        onDelete={async (id) => {
          "use server";
          await deletePageAction(id);
        }}
        emptyTitle={t("pages.emptyTitle", "No pages found")}
        emptyDescription="Create a page to begin editing section content."
      />
    </div>
  );
}
