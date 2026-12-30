import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  CalendarHeart,
  Globe,
  MessageSquareQuote,
} from "lucide-react";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import {
  isBuiltInPageKey,
  publicPathForPage,
} from "@/modules/content/page-keys";
import type { AppLocale } from "@/modules/i18n/routing";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
import { pickLocalizedField } from "@/lib/admin-i18n";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { RoleDashboardHeaderCard } from "@/components/admin/DashboardRolePrimitives";

const LOCALES: Array<{ code: AppLocale; label: string }> = [
  { code: "en", label: "English (EN)" },
  { code: "am", label: "አማርኛ (Amharic)" },
  { code: "om", label: "Afaan Oromoo" },
];

export default async function ContentAdminDashboardPage() {
  const { authorized } = await requireAdminPage("read", "pages");
  if (!authorized) {
    return <ForbiddenView />;
  }
  const { locale, t } = await getServerAdminI18n();

  const [pages, services, blogPosts, testimonialsCount, templatesCount] =
    await Promise.all([
      db.page.findMany({
        where: { deletedAt: null },
        orderBy: { key: "asc" },
        include: { translations: true },
      }),
      db.service.findMany({
        where: { deletedAt: null },
        include: { translations: { select: { locale: true } } },
      }),
      db.blogPost.findMany({
        where: { deletedAt: null },
        include: { translations: { select: { locale: true } } },
      }),
      db.testimonial.count({ where: { deletedAt: null } }),
      db.invitationTemplate.count({ where: { deletedAt: null } }),
    ]);

  const totalTranslatable = pages.length + services.length + blogPosts.length;
  const allTranslationSets = [
    ...pages.map((p) => new Set(p.translations.map((t) => t.locale))),
    ...services.map((s) => new Set(s.translations.map((t) => t.locale))),
    ...blogPosts.map((b) => new Set(b.translations.map((t) => t.locale))),
  ];

  const localeStats = LOCALES.map((loc) => {
    const count = allTranslationSets.filter((set) => set.has(loc.code)).length;
    const pct =
      totalTranslatable === 0
        ? 100
        : Math.round((count / totalTranslatable) * 100);
    const missing = Math.max(0, totalTranslatable - count);
    return {
      ...loc,
      count,
      pct,
      missing,
    };
  });

  const moduleCards = [
    {
      label: "Services & Packages",
      count: services.length,
      href: "/admin/services",
      icon: Briefcase,
    },
    {
      label: "Planning Resources & Blog",
      count: blogPosts.length,
      href: "/admin/blog",
      icon: BookOpen,
    },
    {
      label: "Testimonials Queue",
      count: testimonialsCount,
      href: "/admin/testimonials",
      icon: MessageSquareQuote,
    },
    {
      label: "Invitation Templates",
      count: templatesCount,
      href: "/admin/invitations",
      icon: CalendarHeart,
    },
  ];

  return (
    <div className="space-y-6">
      <RoleDashboardHeaderCard
        title={t(
          "dash.contentAdminTitle",
          "Pages, Copy & Multilingual Content"
        )}
        roleBadge={t("role.CONTENT_ADMIN.short", "Content Admin")}
        subtitle={t(
          "dash.contentAdminSubtitle",
          "Manage multilingual copy, service packages, planning resources, and client testimonials."
        )}
        actions={
          <>
            <Link
              href="/admin/languages"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span>{t("languages.title", "Website Texts & Languages")}</span>
            </Link>
            <Link
              href="/en"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-royal-wine hover:bg-royal-wine-hover inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white shadow-xs transition-colors"
            >
              <span>Preview Live Site</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </>
        }
      />

      {/* 3 Multilingual Completeness Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {localeStats.map((stat) => (
          <Link
            key={stat.code}
            href="/admin/languages"
            className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700/80 dark:bg-slate-800"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.05em] text-[#64748B] uppercase dark:text-slate-400">
                <span>{stat.label}</span>
                <ArrowRight
                  className="text-royal-wine h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 dark:text-rose-400"
                  aria-hidden="true"
                />
              </span>
              <span className="text-royal-wine text-[26px] leading-none font-bold tracking-tight dark:text-rose-400">
                {stat.pct}%
              </span>
            </div>

            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {stat.missing === 0
                ? `All ${totalTranslatable} records translated`
                : `${stat.missing} record(s) missing translation`}
            </p>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
              <div
                className={
                  stat.pct === 100
                    ? "bg-antique-gold h-full rounded-full"
                    : "bg-royal-wine h-full rounded-full"
                }
                style={{ width: `${stat.pct}%` }}
              />
            </div>
          </Link>
        ))}
      </div>

      {/* Page & Section Editor List */}
      <section className="border-warm-ivory-border border-t-antique-gold bg-warm-ivory-soft overflow-hidden rounded-xl border border-t-2 shadow-xs">
        <div className="border-warm-ivory-border flex flex-wrap items-center justify-between gap-4 border-b px-6 py-5">
          <div>
            <h2 className="font-heading text-dark-espresso text-2xl font-medium">
              Page &amp; Section Overview
            </h2>
            <p className="text-dark-espresso-muted mt-0.5 text-xs">
              Overview of core website pages, multilingual copy, and publish
              status
            </p>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left text-sm [&_th]:whitespace-nowrap">
            <thead className="border-warm-ivory-border bg-warm-ivory text-dark-espresso-muted border-b text-xs font-semibold tracking-wider uppercase">
              <tr>
                <th className="px-6 py-3.5">Page Key / Title</th>
                <th className="px-4 py-3.5">Last Updated</th>
                <th className="px-4 py-3.5">Language Status</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-warm-ivory-border/70 divide-y">
              {pages.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-dark-espresso-muted px-6 py-8 text-center text-sm"
                  >
                    No CMS pages created yet. Open All Pages to create one.
                  </td>
                </tr>
              ) : (
                pages.map((page) => {
                  const localizedTitle = pickLocalizedField(
                    page.translations,
                    locale,
                    (x) => x.title,
                    page.key
                  );
                  const langs = new Set(page.translations.map((t) => t.locale));
                  return (
                    <tr key={page.id} className="hover:bg-warm-ivory/60">
                      <td className="px-6 py-4">
                        <p className="text-dark-espresso font-medium">
                          {localizedTitle}
                        </p>
                        <p className="text-dark-espresso-muted text-xs">
                          /{page.slug}
                        </p>
                      </td>
                      <td className="text-dark-espresso-muted px-4 py-4 text-xs">
                        {page.updatedAt.toISOString().slice(0, 10)}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {(["en", "am", "om"] as const).map((loc) => (
                            <Badge
                              key={loc}
                              variant={langs.has(loc) ? "gold" : "neutral"}
                            >
                              {loc.toUpperCase()}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <Badge
                          variant={
                            page.status === "PUBLISHED" ? "wine" : "neutral"
                          }
                        >
                          {page.status === "PUBLISHED" ? "Published" : "Draft"}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/admin/pages/${page.id}`}
                            className={buttonClasses({
                              variant: "primary",
                              className: "min-h-9 px-3 py-1.5 text-xs",
                            })}
                          >
                            Edit
                          </Link>
                          {(page.status === "PUBLISHED" ||
                            isBuiltInPageKey(page.key)) && (
                            <Link
                              href={`/en${publicPathForPage(page)}`}
                              target="_blank"
                              className={buttonClasses({
                                variant: "secondary",
                                className: "min-h-9 px-3 py-1.5 text-xs",
                              })}
                            >
                              View Live
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Content Modules Quick Links */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {moduleCards.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.label}
              href={mod.href}
              className="group border-warm-ivory-border bg-warm-ivory-soft hover:border-antique-gold flex items-center justify-between rounded-xl border p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <p className="text-dark-espresso-muted text-xs font-medium">
                  {mod.label}
                </p>
                <p className="font-heading text-dark-espresso mt-2 text-3xl font-semibold">
                  {mod.count}
                </p>
              </div>
              <span className="bg-royal-wine-tint text-royal-wine inline-flex h-11 w-11 items-center justify-center rounded-lg">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
