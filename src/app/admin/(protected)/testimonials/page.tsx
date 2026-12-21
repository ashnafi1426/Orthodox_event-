import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { parseListQuery } from "@/modules/content/pagination";
import { deleteTestimonialAction } from "@/modules/content/actions";
import { buttonClasses } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { AdminDataTable } from "@/components/admin/cms/AdminDataTable";

export default async function AdminTestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized } = await requireAdminPage("read", "testimonials");
  if (!authorized) return <ForbiddenView />;

  const query = parseListQuery(
    await searchParams,
    ["order", "createdAt"],
    "order"
  );
  const where = {
    deletedAt: null,
    ...(query.q
      ? {
          OR: [
            { authorName: { contains: query.q, mode: "insensitive" as const } },
            { eventType: { contains: query.q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    db.testimonial.count({ where }),
    db.testimonial.findMany({
      where,
      orderBy: { [query.sort]: query.dir },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      include: { translations: true },
    }),
  ]);

  const rows = items.map((r) => ({
    id: r.id,
    cells: {
      authorName: r.authorName,
      eventType: r.eventType,
      consent: {
        badge: r.consentGiven ? "Consented" : "No Consent",
        variant: r.consentGiven ? ("gold" as const) : ("neutral" as const),
      },
      approved: {
        badge: r.approved ? "Approved" : "Pending",
        variant: r.approved ? ("wine" as const) : ("neutral" as const),
      },
    },
    editHref: `/admin/testimonials/${r.id}`,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl">
            Testimonials
          </h1>
          <p className="text-dark-espresso-muted mt-1 text-sm">
            Only approved testimonials with verified client consent are shown
            publicly.
          </p>
        </div>
        <Link
          href="/admin/testimonials/new"
          className={buttonClasses({
            variant: "primary",
            className: "rounded-lg",
          })}
        >
          New Testimonial
        </Link>
      </div>

      <AdminDataTable
        basePath="/admin/testimonials"
        rows={rows}
        total={total}
        page={query.page}
        pageSize={query.pageSize}
        q={query.q}
        columns={[
          { key: "authorName", label: "Author" },
          { key: "eventType", label: "Event" },
          { key: "consent", label: "Consent" },
          { key: "approved", label: "Status" },
        ]}
        onDelete={async (id) => {
          "use server";
          await deleteTestimonialAction(id);
        }}
        emptyTitle="No testimonials yet"
        emptyDescription="Add client testimonials with verified consent."
      />
    </div>
  );
}
