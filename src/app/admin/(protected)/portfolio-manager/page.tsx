import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FolderKanban,
  FolderPlus,
  Image as ImageIcon,
  Pencil,
  ShieldCheck,
  Star,
} from "lucide-react";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { PORTFOLIO_CATEGORY_LABELS } from "@/modules/portfolio/categories";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
import { pickLocalizedField } from "@/lib/admin-i18n";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { SephImage } from "@/components/ui/SephImage";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import {
  RoleDashboardHeaderCard,
  RoleKpiCard,
  type KpiAccent,
} from "@/components/admin/DashboardRolePrimitives";

export const dynamic = "force-dynamic";

export default async function PortfolioManagerDashboardPage() {
  const { authorized } = await requireAdminPage("read", "portfolio");
  if (!authorized) {
    return <ForbiddenView />;
  }
  const { locale, t } = await getServerAdminI18n();

  const [projects, mediaStats] = await Promise.all([
    db.portfolioProject.findMany({
      where: { deletedAt: null },
      orderBy: [{ isFeatured: "desc" }, { updatedAt: "desc" }],
      include: {
        translations: true,
        media: {
          where: { media: { deletedAt: null, type: "IMAGE" } },
          orderBy: { order: "asc" },
          take: 1,
          include: { media: true },
        },
        _count: {
          select: { media: { where: { media: { deletedAt: null } } } },
        },
      },
    }),
    db.mediaAsset.aggregate({
      where: { deletedAt: null },
      _count: true,
      _sum: { size: true },
    }),
  ]);

  const featuredCount = projects.filter(
    (p) => p.isFeatured && p.status === "PUBLISHED" && p.clientPermissionGranted
  ).length;
  const pendingPermissionCount = projects.filter(
    (p) => !p.clientPermissionGranted
  ).length;
  const totalBytes = mediaStats._sum.size ?? 0;
  const totalMb = (totalBytes / (1024 * 1024)).toFixed(1);

  const kpis: Array<{
    label: string;
    value: number;
    hint: string;
    href: string;
    accent: KpiAccent;
    icon: typeof FolderKanban;
  }> = [
    {
      label: "Total Projects",
      value: projects.length,
      hint: "Active portfolio records",
      href: "/admin/portfolio",
      accent: "indigo",
      icon: FolderKanban,
    },
    {
      label: "Featured on Home",
      value: featuredCount,
      hint: "Published & permitted",
      href: "/admin/portfolio",
      accent: "emerald",
      icon: Star,
    },
    {
      label: "Pending Client Permission",
      value: pendingPermissionCount,
      hint: "Requires sign-off to publish",
      href: "/admin/portfolio?permission=pending",
      accent: "amber",
      icon: ShieldCheck,
    },
    {
      label: "Media Library",
      value: mediaStats._count,
      hint: `${totalMb} MB stored`,
      href: "/admin/gallery",
      accent: "wine",
      icon: ImageIcon,
    },
  ];

  return (
    <div className="space-y-6">
      <RoleDashboardHeaderCard
        title={t(
          "dash.portfolioMgrTitle",
          "Selected Projects & Media Galleries"
        )}
        roleBadge={t("role.PORTFOLIO_MANAGER.short", "Portfolio Mgr")}
        subtitle={t(
          "dash.portfolioMgrSubtitle",
          "Curate Orthodox wedding celebrations, verify written client consent, and manage media assets."
        )}
        actions={
          <>
            <Link
              href="/admin/gallery"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ImageIcon className="h-4 w-4" aria-hidden="true" />
              <span>{t("gallery.title", "Photo & Media Library")}</span>
            </Link>
            <Link
              href="/admin/portfolio/new"
              className="bg-royal-wine hover:bg-royal-wine-hover inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white shadow-xs transition-colors"
            >
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
              <span>New Project</span>
            </Link>
          </>
        }
      />

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((card) => (
          <RoleKpiCard key={card.label} {...card} />
        ))}
      </div>

      {/* Project Cards Manager */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-dark-espresso text-2xl font-medium">
              Project Cards Manager
            </h2>
            <p className="text-dark-espresso-muted text-xs">
              Curated Orthodox wedding ceremonies, feasts, and sacred
              celebrations
            </p>
          </div>
          <Link
            href="/admin/portfolio"
            className="text-royal-wine text-xs font-medium hover:underline"
          >
            Open Table View →
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="border-warm-ivory-border bg-warm-ivory-soft rounded-xl border border-dashed p-10 text-center">
            <p className="text-dark-espresso-muted text-sm">
              No portfolio projects created yet.
            </p>
            <div className="mt-4">
              <Link
                href="/admin/portfolio/new"
                className={buttonClasses({ variant: "primary" })}
              >
                Create First Project
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const title = pickLocalizedField(
                project.translations,
                locale,
                (x) => x.title,
                project.slug
              );
              const cover = project.media[0]?.media.url ?? null;
              const canPreviewPublic =
                project.status === "PUBLISHED" &&
                project.clientPermissionGranted;

              return (
                <article
                  key={project.id}
                  className="border-warm-ivory-border bg-warm-ivory-soft flex flex-col overflow-hidden rounded-xl border shadow-xs"
                >
                  <div className="bg-warm-ivory-muted relative aspect-[16/10] w-full overflow-hidden">
                    {cover ? (
                      <SephImage
                        src={cover}
                        alt={title}
                        fill
                        className="object-cover object-top"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    ) : (
                      <div className="text-dark-espresso-muted flex h-full items-center justify-center text-xs">
                        No cover media attached
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-heading text-dark-espresso text-xl font-medium">
                          {title}
                        </h3>
                        <div className="flex items-center gap-1">
                          <Link
                            href={`/admin/portfolio/${project.id}`}
                            aria-label={`Edit ${title}`}
                            className="border-warm-ivory-border text-dark-espresso hover:border-royal-wine hover:text-royal-wine inline-flex min-h-9 min-w-9 items-center justify-center rounded-md border"
                          >
                            <Pencil
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                          {canPreviewPublic && (
                            <Link
                              href={`/en/portfolio/${project.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`View ${title} live`}
                              className="border-warm-ivory-border text-dark-espresso hover:border-royal-wine hover:text-royal-wine inline-flex min-h-9 min-w-9 items-center justify-center rounded-md border"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          )}
                        </div>
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        <Badge variant="neutral">
                          {PORTFOLIO_CATEGORY_LABELS[project.category]}
                        </Badge>
                        {project.clientPermissionGranted ? (
                          <Badge variant="wine" className="gap-1">
                            <CheckCircle2
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                            <span>Client Approved</span>
                          </Badge>
                        ) : (
                          <Badge variant="gold" className="gap-1">
                            <AlertCircle
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                            <span>Pending Permission</span>
                          </Badge>
                        )}
                        {project.isFeatured && (
                          <Badge variant="gold">Pinned to Home</Badge>
                        )}
                      </div>
                    </div>

                    <p className="border-warm-ivory-border/70 text-dark-espresso-muted mt-4 border-t pt-3 text-xs">
                      {project._count.media} Media Asset(s) · Status:{" "}
                      <span className="text-dark-espresso font-medium">
                        {project.status === "PUBLISHED" ? "Published" : "Draft"}
                      </span>
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Client Permission Guard Reminder */}
      <section className="border-antique-gold/50 bg-warm-ivory-soft flex flex-wrap items-center justify-between gap-4 rounded-xl border p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck
            className="text-royal-wine mt-0.5 h-5 w-5 shrink-0"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-dark-espresso text-sm font-semibold">
              Client Photo-Release Permission Policy
            </h2>
            <p className="text-dark-espresso-muted mt-0.5 text-xs">
              Projects and linked gallery assets cannot be published to the
              public website unless written client permission is confirmed for
              the project and for every photo and video in it.
            </p>
          </div>
        </div>
        <Link
          href="/admin/portfolio/new"
          className={buttonClasses({
            variant: "primary",
            className: "text-xs",
          })}
        >
          Upload &amp; Verify Project
        </Link>
      </section>
    </div>
  );
}
