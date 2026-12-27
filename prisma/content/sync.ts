import type { PrismaClient } from "../../src/generated/prisma/client";
import { PLACEHOLDER_MARK } from "../../src/modules/content/placeholder";
import {
  NEW_INVITATION_CATEGORIES,
  NEW_INVITATION_TEMPLATES,
} from "./invitations";
import { PAGE_HTML, PAGE_TITLES } from "./pages";
import { BLOG_CATEGORIES, RESOURCES, REVIEW_NEEDED } from "./resources";
import {
  COMMON_FAQS,
  DUPLICATE_SERVICE,
  INQUIRY_LABEL,
  OLD_SEED_SUMMARIES,
  PROCESS_STEPS,
  REPLACED_CATEGORY_SLUGS,
  SERVICE_CATEGORIES,
  SERVICES,
  type CategoryContent,
  type Loc,
  type ServiceContent,
} from "./services";

const LOCALES: Loc[] = ["en", "am", "om"];

const isPlaceholder = (value: unknown) =>
  JSON.stringify(value ?? "").includes(PLACEHOLDER_MARK);

export function buildServiceTranslation(
  service: ServiceContent,
  category: CategoryContent,
  locale: Loc
) {
  const [title, summary, detail, inclusions] = service.text[locale];
  return {
    title,
    summary,
    description: `<p>${detail}</p>`,
    inclusions,
    processSteps: PROCESS_STEPS[locale].map(([stepTitle, description]) => ({
      title: stepTitle,
      description,
    })),
    faqs: [...category.faqs[locale], ...COMMON_FAQS[locale]].map(
      ([question, answer]) => ({ question, answer })
    ),
    inquiryLabel: INQUIRY_LABEL[locale],
  };
}

async function syncServices(prisma: PrismaClient) {
  const categoryIds = new Map<string, string>();
  for (const cat of SERVICE_CATEGORIES) {
    const row = await prisma.serviceCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: { slug: cat.slug, order: cat.order },
    });
    categoryIds.set(cat.slug, row.id);
    for (const locale of LOCALES) {
      const [title, description] = cat.text[locale];
      await prisma.serviceCategoryTranslation.upsert({
        where: { categoryId_locale: { categoryId: row.id, locale } },
        update: {},
        create: { categoryId: row.id, locale, title, description },
      });
    }
  }

  const order = new Map<string, number>();
  for (const svc of SERVICES) {
    const category = SERVICE_CATEGORIES.find((c) => c.slug === svc.category)!;
    const categoryId = categoryIds.get(svc.category)!;
    const position = (order.get(svc.category) ?? 0) + 1;
    order.set(svc.category, position);

    const existing = await prisma.service.findUnique({
      where: { slug: svc.slug },
      include: { category: true, translations: true },
    });
    const row =
      existing ??
      (await prisma.service.create({
        data: {
          slug: svc.slug,
          categoryId,
          order: position,
          isFeatured: svc.featured ?? false,
          status: "PUBLISHED",
        },
      }));

    if (existing && REPLACED_CATEGORY_SLUGS.includes(existing.category.slug)) {
      await prisma.service.update({
        where: { id: existing.id },
        data: { categoryId, order: position },
      });
    }

    for (const locale of LOCALES) {
      const data = buildServiceTranslation(svc, category, locale);
      const current = existing?.translations.find((t) => t.locale === locale);
      if (!current) {
        await prisma.serviceTranslation.create({
          data: { serviceId: row.id, locale, ...data },
        });
      } else if (
        locale === "en" &&
        OLD_SEED_SUMMARIES.includes(current.summary) &&
        current.description === `<p>${current.summary}</p>`
      ) {
        await prisma.serviceTranslation.update({
          where: { id: current.id },
          data,
        });
      }
    }
  }

  // Two copies of the diaspora service exist in older databases. Keep one
  // online and keep the other, with its picture, as a draft.
  const duplicate = await prisma.service.findUnique({
    where: { slug: DUPLICATE_SERVICE.old },
    include: { category: true, translations: true },
  });
  const kept = await prisma.service.findUnique({
    where: { slug: DUPLICATE_SERVICE.keep },
  });
  if (
    duplicate &&
    kept &&
    REPLACED_CATEGORY_SLUGS.includes(duplicate.category.slug) &&
    duplicate.translations.every((t) => OLD_SEED_SUMMARIES.includes(t.summary))
  ) {
    await prisma.service.update({
      where: { id: duplicate.id },
      data: { status: "DRAFT", categoryId: kept.categoryId, order: 99 },
    });
  }

  // Hide replaced categories only when nothing is left in them.
  for (const slug of REPLACED_CATEGORY_SLUGS) {
    await prisma.serviceCategory.updateMany({
      where: { slug, deletedAt: null, services: { none: {} } },
      data: { deletedAt: new Date() },
    });
  }
}

async function syncInvitations(prisma: PrismaClient) {
  for (const cat of NEW_INVITATION_CATEGORIES) {
    const row = await prisma.invitationCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: { slug: cat.slug, order: cat.order },
    });
    for (const locale of LOCALES) {
      const [title, description] = cat.text[locale];
      await prisma.invitationCategoryTranslation.upsert({
        where: { categoryId_locale: { categoryId: row.id, locale } },
        update: {},
        create: { categoryId: row.id, locale, title, description },
      });
    }
  }

  for (const tpl of NEW_INVITATION_TEMPLATES) {
    const category = await prisma.invitationCategory.findUnique({
      where: { slug: tpl.category },
    });
    if (!category || category.deletedAt) continue;
    const exists = await prisma.invitationTemplate.findUnique({
      where: { slug: tpl.slug },
    });
    if (exists) continue;

    await prisma.invitationTemplate.create({
      data: {
        categoryId: category.id,
        slug: tpl.slug,
        order: tpl.order,
        styleTags: tpl.tags,
        supportedLocales: LOCALES,
        isActive: true,
        layoutConfig: {
          version: 1,
          theme: tpl.theme,
          layoutVariant: tpl.variant,
          slots: {
            showNames: true,
            showDateTime: true,
            showChurch: tpl.showChurch,
            showVenue: true,
            showMapLink: true,
            showPhotos: true,
            maxPhotos: tpl.variant === "split-portrait" ? 2 : 1,
            showMessage: true,
            showRsvpSection: true,
          },
        },
        translations: {
          create: LOCALES.map((locale) => ({
            locale,
            title: tpl.text[locale][0],
            description: tpl.text[locale][1],
          })),
        },
      },
    });
  }
}

async function syncPages(prisma: PrismaClient) {
  for (const p of PAGE_TITLES) {
    const page = await prisma.page.upsert({
      where: { key: p.key },
      update: {},
      create: { key: p.key, slug: p.key, status: "PUBLISHED" },
      include: { translations: true },
    });
    for (const locale of LOCALES) {
      const body = { html: PAGE_HTML[p.key]?.[locale] ?? "" };
      const current = page.translations.find((t) => t.locale === locale);
      if (!current) {
        await prisma.pageTranslation.create({
          data: { pageId: page.id, locale, title: p.title[locale], body },
        });
      } else if (isPlaceholder(current.body)) {
        await prisma.pageTranslation.update({
          where: { id: current.id },
          data: { body },
        });
      }
    }
  }
}

async function syncResources(prisma: PrismaClient) {
  const categoryIds = new Map<string, string>();
  for (const cat of BLOG_CATEGORIES) {
    const row = await prisma.blogCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: { slug: cat.slug, order: cat.order },
    });
    categoryIds.set(cat.slug, row.id);
    for (const locale of LOCALES) {
      await prisma.blogCategoryTranslation.upsert({
        where: { categoryId_locale: { categoryId: row.id, locale } },
        update: {},
        create: { categoryId: row.id, locale, title: cat.title[locale] },
      });
    }
  }

  for (const r of RESOURCES) {
    const post = await prisma.blogPost.upsert({
      where: { slug: r.slug },
      update: {},
      create: {
        slug: r.slug,
        kind: r.kind,
        categoryId: categoryIds.get(r.category)!,
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
      include: { translations: true },
    });
    for (const locale of LOCALES) {
      const [title, excerpt, html] = r.text[locale];
      const data = { title, excerpt, body: { html } };
      const current = post.translations.find((t) => t.locale === locale);
      if (!current) {
        await prisma.blogPostTranslation.create({
          data: { postId: post.id, locale, ...data },
        });
      } else if (isPlaceholder([current.body, current.excerpt])) {
        await prisma.blogPostTranslation.update({
          where: { id: current.id },
          data,
        });
      }
    }
  }

  for (const r of REVIEW_NEEDED) {
    const exists = await prisma.blogPost.findUnique({
      where: { slug: r.slug },
    });
    if (exists) continue;
    const note = `${PLACEHOLDER_MARK} – client and clergy review required]`;
    await prisma.blogPost.create({
      data: {
        slug: r.slug,
        kind: "ARTICLE",
        categoryId: categoryIds.get("orthodox-traditions")!,
        status: "DRAFT",
        translations: {
          create: {
            locale: "en",
            title: r.title,
            excerpt: note,
            body: { html: `<p>${note}</p>` },
          },
        },
      },
    });
  }
}

/**
 * Adds the website content of the client brief. Safe to run again: it creates
 * what is missing and replaces untouched first-version text only. Texts that
 * staff have edited are never changed and nothing is deleted permanently.
 */
export async function syncWebsiteContent(prisma: PrismaClient) {
  await syncServices(prisma);
  await syncInvitations(prisma);
  await syncPages(prisma);
  await syncResources(prisma);
}
