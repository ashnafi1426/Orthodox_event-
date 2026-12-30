import { db } from "@/lib/db";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
import { pickLocalizedField } from "@/lib/admin-i18n";
import { hasDbPermission, requireAdminPage } from "@/modules/auth/guard";
import { flattenMessages, isSafeOverride } from "@/modules/i18n/overrides";
import { locales, type AppLocale } from "@/modules/i18n/routing";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import {
  LanguagesDashboard,
  type InterfaceTextRow,
  type TranslationGapRow,
} from "@/components/admin/cms/LanguagesDashboard";

export const dynamic = "force-dynamic";

/** Internal reference texts that visitors never read. */
const HIDDEN_SECTIONS = ["designSystem."];

type Translated = { translations: Array<{ locale: AppLocale }> };

function gapRow(
  entity: string,
  item: Translated & { id: string },
  label: string,
  editHref: string
): TranslationGapRow | null {
  const present = item.translations.map((t) => t.locale);
  const missingLocales = locales.filter((l) => !present.includes(l));
  return missingLocales.length > 0
    ? { entity, id: item.id, label, missingLocales, editHref }
    : null;
}

async function loadInterfaceTexts(
  stored: unknown
): Promise<InterfaceTextRow[]> {
  const [en, am, om] = await Promise.all(
    locales.map(async (l) =>
      flattenMessages(
        (await import(`../../../../../messages/${l}.json`)).default
      )
    )
  );
  const overrides = (stored ?? {}) as Partial<Record<AppLocale, unknown>>;
  const flat: Record<AppLocale, Record<string, string>> = {
    en: flattenMessages(overrides.en),
    am: flattenMessages(overrides.am),
    om: flattenMessages(overrides.om),
  };

  return Object.keys(en ?? {})
    .filter((key) => !HIDDEN_SECTIONS.some((s) => key.startsWith(s)))
    .map((key) => {
      const original = {
        en: en?.[key] ?? "",
        am: am?.[key] ?? "",
        om: om?.[key] ?? "",
      };
      const edited: InterfaceTextRow["edited"] = {};
      for (const locale of locales) {
        const value = flat[locale][key];
        if (isSafeOverride(original[locale], value)) edited[locale] = value;
      }
      return { key, original, edited };
    });
}

export default async function AdminLanguagesPage() {
  const { authorized, user } = await requireAdminPage("read", "languages");
  if (!authorized) return <ForbiddenView />;
  const { locale, t } = await getServerAdminI18n();

  const translations = { select: { locale: true, title: true } } as const;
  const where = { deletedAt: null };
  const [
    pages,
    services,
    projects,
    testimonials,
    posts,
    team,
    serviceCategories,
    templates,
    invitationCategories,
    overrides,
    canEdit,
    canSeeProjects,
  ] = await Promise.all([
    db.page.findMany({ where, include: { translations } }),
    db.service.findMany({ where, include: { translations } }),
    db.portfolioProject.findMany({ where, include: { translations } }),
    db.testimonial.findMany({
      where,
      include: { translations: { select: { locale: true } } },
    }),
    db.blogPost.findMany({ where, include: { translations } }),
    db.teamMember.findMany({
      where,
      include: { translations: { select: { locale: true, name: true } } },
    }),
    db.serviceCategory.findMany({ where, include: { translations } }),
    db.invitationTemplate.findMany({ where, include: { translations } }),
    db.invitationCategory.findMany({ where, include: { translations } }),
    db.siteSetting.findUnique({ where: { key: "i18n_overrides" } }),
    hasDbPermission(user, "languages", "update"),
    hasDbPermission(user, "portfolio", "read"),
  ]);

  const title = (
    item: { translations: Array<{ locale: AppLocale; title: string }> },
    fallback: string
  ) => pickLocalizedField(item.translations, locale, (x) => x.title, fallback);

  const gaps = [
    ...pages.map((p) =>
      gapRow("Page", p, title(p, p.key), `/admin/pages/${p.id}`)
    ),
    ...services.map((s) =>
      gapRow("Service", s, title(s, s.slug), `/admin/services/${s.id}`)
    ),
    ...serviceCategories.map((c) =>
      gapRow(
        "Service category",
        c,
        title(c, c.slug),
        "/admin/services#categories"
      )
    ),
    ...templates.map((t) =>
      gapRow(
        "Invitation template",
        t,
        title(t, t.slug),
        `/admin/invitations/templates/${t.id}`
      )
    ),
    ...invitationCategories.map((c) =>
      gapRow(
        "Invitation category",
        c,
        title(c, c.slug),
        "/admin/invitations?tab=categories"
      )
    ),
    ...(canSeeProjects ? projects : []).map((p) =>
      gapRow("Portfolio", p, title(p, p.slug), `/admin/portfolio/${p.id}`)
    ),
    ...testimonials.map((t) =>
      gapRow("Testimonial", t, t.authorName, `/admin/testimonials/${t.id}`)
    ),
    ...posts.map((p) =>
      gapRow("Resource", p, title(p, p.slug), `/admin/blog/${p.id}`)
    ),
    ...team.map((m) =>
      gapRow(
        "Team member",
        m,
        pickLocalizedField(m.translations, locale, (x) => x.name, m.id),
        `/admin/team/${m.id}`
      )
    ),
  ].filter((row): row is TranslationGapRow => row !== null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl dark:text-white">
          {t("languages.title", "Languages & Translations")}
        </h1>
        <p className="text-dark-espresso-muted mt-1 text-sm dark:text-slate-300">
          {t(
            "languages.subtitle",
            "Monitor English, Amharic (አማርኛ), and Afaan Oromoo translation completeness across all content."
          )}
        </p>
      </div>
      <LanguagesDashboard
        gaps={gaps}
        texts={await loadInterfaceTexts(overrides?.value)}
        canEdit={canEdit}
      />
    </div>
  );
}
