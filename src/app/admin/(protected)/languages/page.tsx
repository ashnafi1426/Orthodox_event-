import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import {
  LanguagesDashboard,
  type TranslationGapRow,
} from "@/components/admin/cms/LanguagesDashboard";

function missingFrom(localesPresent: string[]): Array<"en" | "am" | "om"> {
  const expected: Array<"en" | "am" | "om"> = ["en", "am", "om"];
  return expected.filter((l) => !localesPresent.includes(l));
}

export default async function AdminLanguagesPage() {
  const { authorized } = await requireAdminPage("read", "languages");
  if (!authorized) return <ForbiddenView />;

  const [pages, services, projects, testimonials, posts, overridesSetting] =
    await Promise.all([
      db.page.findMany({
        where: { deletedAt: null },
        include: { translations: { select: { locale: true, title: true } } },
      }),
      db.service.findMany({
        where: { deletedAt: null },
        include: { translations: { select: { locale: true, title: true } } },
      }),
      db.portfolioProject.findMany({
        where: { deletedAt: null },
        include: { translations: { select: { locale: true, title: true } } },
      }),
      db.testimonial.findMany({
        where: { deletedAt: null },
        include: { translations: { select: { locale: true } } },
      }),
      db.blogPost.findMany({
        where: { deletedAt: null },
        include: { translations: { select: { locale: true, title: true } } },
      }),
      db.siteSetting.findUnique({ where: { key: "i18n_overrides" } }),
    ]);

  const gaps: TranslationGapRow[] = [];

  for (const p of pages) {
    const missing = missingFrom(p.translations.map((t) => t.locale));
    if (missing.length > 0) {
      gaps.push({
        entity: "Page",
        id: p.id,
        label: p.translations.find((t) => t.locale === "en")?.title ?? p.key,
        missingLocales: missing,
        editHref: `/admin/pages/${p.id}`,
      });
    }
  }

  for (const s of services) {
    const missing = missingFrom(s.translations.map((t) => t.locale));
    if (missing.length > 0) {
      gaps.push({
        entity: "Service",
        id: s.id,
        label: s.translations.find((t) => t.locale === "en")?.title ?? s.slug,
        missingLocales: missing,
        editHref: `/admin/services/${s.id}`,
      });
    }
  }

  for (const pr of projects) {
    const missing = missingFrom(pr.translations.map((t) => t.locale));
    if (missing.length > 0) {
      gaps.push({
        entity: "Portfolio",
        id: pr.id,
        label: pr.translations.find((t) => t.locale === "en")?.title ?? pr.slug,
        missingLocales: missing,
        editHref: `/admin/portfolio/${pr.id}`,
      });
    }
  }

  for (const tm of testimonials) {
    const missing = missingFrom(tm.translations.map((t) => t.locale));
    if (missing.length > 0) {
      gaps.push({
        entity: "Testimonial",
        id: tm.id,
        label: tm.authorName,
        missingLocales: missing,
        editHref: `/admin/testimonials/${tm.id}`,
      });
    }
  }

  for (const bp of posts) {
    const missing = missingFrom(bp.translations.map((t) => t.locale));
    if (missing.length > 0) {
      gaps.push({
        entity: "BlogPost",
        id: bp.id,
        label: bp.translations.find((t) => t.locale === "en")?.title ?? bp.slug,
        missingLocales: missing,
        editHref: `/admin/blog/${bp.id}`,
      });
    }
  }

  const initialOverrides = JSON.stringify(
    overridesSetting?.value ?? { en: {}, am: {}, om: {} },
    null,
    2
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-dark-espresso text-3xl font-medium">
          Languages & Translations
        </h1>
        <p className="text-dark-espresso-muted mt-1 text-sm">
          Track missing translations across content entities and manage UI
          string overrides.
        </p>
      </div>
      <LanguagesDashboard gaps={gaps} initialOverrides={initialOverrides} />
    </div>
  );
}
