import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { buttonClasses } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    action?: string;
    entity?: string;
    page?: string;
  }>;
}) {
  const { authorized, user } = await requireAdminPage("read", "audit");
  if (!authorized || user.role !== "SUPER_ADMIN") {
    return <ForbiddenView />;
  }

  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const actionFilter = (sp.action ?? "").trim();
  const entityFilter = (sp.entity ?? "").trim();
  const page = Math.max(1, Number(sp.page ?? "1") || 1);

  const where = {
    ...(actionFilter ? { action: actionFilter } : {}),
    ...(entityFilter ? { entity: entityFilter } : {}),
    ...(q
      ? {
          OR: [
            { action: { contains: q, mode: "insensitive" as const } },
            { entity: { contains: q, mode: "insensitive" as const } },
            { entityId: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [logs, total, distinctActions, distinctEntities] = await Promise.all([
    db.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        actor: { select: { name: true, email: true, role: true } },
      },
    }),
    db.auditLog.count({ where }),
    db.auditLog.findMany({
      distinct: ["action"],
      select: { action: true },
      orderBy: { action: "asc" },
    }),
    db.auditLog.findMany({
      distinct: ["entity"],
      select: { entity: true },
      orderBy: { entity: "asc" },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function pageHref(nextPage: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (actionFilter) params.set("action", actionFilter);
    if (entityFilter) params.set("entity", entityFilter);
    params.set("page", String(nextPage));
    return `/admin/audit?${params.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl">
          Audit Log
        </h1>
        <p className="text-dark-espresso-muted mt-1 text-sm">
          Read-only record of administrative logins, content changes, permission
          updates, and exports ({total} entries).
        </p>
      </div>

      <form
        method="GET"
        action="/admin/audit"
        className="border-warm-ivory-border bg-warm-ivory-soft grid grid-cols-1 gap-3 rounded-xl border p-4 md:grid-cols-4"
      >
        <Input
          name="q"
          defaultValue={q}
          placeholder="Search action, entity, or ID..."
          aria-label="Search audit logs"
        />
        <Select
          name="action"
          defaultValue={actionFilter}
          aria-label="Filter by action"
        >
          <option value="">All Actions</option>
          {distinctActions.map((a) => (
            <option key={a.action} value={a.action}>
              {a.action}
            </option>
          ))}
        </Select>
        <Select
          name="entity"
          defaultValue={entityFilter}
          aria-label="Filter by entity"
        >
          <option value="">All Entities</option>
          {distinctEntities.map((e) => (
            <option key={e.entity} value={e.entity}>
              {e.entity}
            </option>
          ))}
        </Select>
        <div className="flex gap-2">
          <button
            type="submit"
            className={buttonClasses({ variant: "primary" })}
          >
            Filter
          </button>
          <Link
            href="/admin/audit"
            className={buttonClasses({ variant: "ghost" })}
          >
            Reset
          </Link>
        </div>
      </form>

      <section className="border-warm-ivory-border bg-warm-ivory-soft overflow-x-auto rounded-xl border p-6">
        {logs.length === 0 ? (
          <p className="text-dark-espresso-muted text-sm">
            No matching audit log entries found.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-warm-ivory-border text-dark-espresso-muted border-b text-xs uppercase">
                <th className="py-2 pr-4">Timestamp</th>
                <th className="py-2 pr-4">Action</th>
                <th className="py-2 pr-4">Entity</th>
                <th className="py-2 pr-4">Actor</th>
                <th className="py-2">IP</th>
              </tr>
            </thead>
            <tbody className="divide-warm-ivory-muted divide-y">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="text-dark-espresso-muted py-2.5 pr-4 text-xs">
                    {log.createdAt.toISOString()}
                  </td>
                  <td className="text-royal-wine py-2.5 pr-4 font-mono text-xs">
                    {log.action}
                  </td>
                  <td className="text-dark-espresso py-2.5 pr-4 text-xs">
                    {log.entity} ({log.entityId})
                  </td>
                  <td className="text-dark-espresso py-2.5 pr-4 text-xs">
                    {log.actor?.name ?? "System"}
                  </td>
                  <td className="text-dark-espresso-muted py-2.5 font-mono text-xs">
                    {log.ip ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {totalPages > 1 && (
          <div className="border-warm-ivory-border mt-4 flex items-center justify-between border-t pt-4 text-xs">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              {page > 1 && (
                <Link
                  href={pageHref(page - 1)}
                  className={buttonClasses({ variant: "secondary" })}
                >
                  Previous
                </Link>
              )}
              {page < totalPages && (
                <Link
                  href={pageHref(page + 1)}
                  className={buttonClasses({ variant: "secondary" })}
                >
                  Next
                </Link>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
