import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FolderPlus,
  Image as ImageIcon,
  Pencil,
  ShieldCheck,
} from "lucide-react";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { SephImage } from "@/components/ui/SephImage";
import { ForbiddenView } from "@/components/admin/ForbiddenView";

export default async function PortfolioManagerDashboardPage() {
  const { authorized } = await requireAdminPage("read", "portfolio");
  if (!authorized) {
    return <ForbiddenView />;
  }

  const [projects, mediaStats] = await Promise.all([
    db.portfolioProject.findMany({
      where: { deletedAt: null },
      orderBy: [{ isFeatured: "desc" }, { updatedAt: "desc" }],
      include: {
        translations: true,
        media: {
          orderBy: { order: "asc" },
          take: 1,
          include: { media: true },
        },
        _count: { select: { media: true } },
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

  const kpis = [
    {
      label: "Total Projects",
      value: projects.length,
      hint: "Active portfolio records",
      href: "/admin/portfolio",
    },
    {
      label: "Featured on Home",
      value: featuredCount,
      hint: "Published & permitted",
      href: "/admin/portfolio",
    },
    {
      label: "Pending Client Permission",
      value: pendingPermissionCount,
      hint: "Requires sign-off to publish",
      href: "/admin/portfolio",
    },
    {
      label: "Media Library",
      value: mediaStats._count,
      hint: `${totalMb} MB stored`,
      href: "/admin/gallery",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-royal-wine text-xs font-semibold tracking-[0.16em] uppercase">
            Portfolio Manager / Selected Projects &amp; Media Galleries
          </p>
          <h1 className="font-heading text-dark-espresso mt-1 text-3xl font-medium sm:text-4xl">
            Selected Projects &amp; Media Galleries
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/gallery"
            className={buttonClasses({
              variant: "secondary",
              className: "gap-1.5",
            })}
          >
            <ImageIcon className="h-4 w-4" aria-hidden="true" />
            <span>Photo &amp; Media Library</span>
          </Link>
          <Link
            href="/admin/portfolio/new"
            className={buttonClasses({
              variant: "primary",
              className: "gap-1.5",
            })}
          >
            <FolderPlus className="h-4 w-4" aria-hidden="true" />
            <span>New Project</span>
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="border-warm-ivory-border bg-warm-ivory-soft hover:border-antique-gold rounded-xl border p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <p className="text-dark-espresso-muted text-xs font-medium">
              {card.label}
            </p>
            <p className="font-heading text-dark-espresso mt-3 text-4xl font-semibold">
              {card.value}
            </p>
            <p className="text-dark-espresso-muted mt-1 text-xs">{card.hint}</p>
          </Link>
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
              const enTr = project.translations.find((t) => t.locale === "en");
              const title = enTr?.title ?? project.slug;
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
                          {project.category.replace(/_/g, " ")}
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
                        {project.status}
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
              public website unless written client permission is verified
              (`clientPermissionGranted = true`).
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
