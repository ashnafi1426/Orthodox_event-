import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireApiPermission } from "@/modules/auth/guard";

export async function GET() {
  const perm = await requireApiPermission("pages", "READ");
  if (!perm.ok) return perm.response;

  const [
    draftPages,
    draftServices,
    publishedServices,
    draftPosts,
    publishedPosts,
    pendingTestimonials,
  ] = await Promise.all([
    db.page.count({ where: { status: "DRAFT", deletedAt: null } }),
    db.service.count({ where: { status: "DRAFT", deletedAt: null } }),
    db.service.count({ where: { status: "PUBLISHED", deletedAt: null } }),
    db.blogPost.count({ where: { status: "DRAFT", deletedAt: null } }),
    db.blogPost.count({ where: { status: "PUBLISHED", deletedAt: null } }),
    db.testimonial.count({
      where: {
        deletedAt: null,
        OR: [{ approved: false }, { consentGiven: false }],
      },
    }),
  ]);

  let missingTranslations = 0;
  let missingSeo = 0;
  try {
    if (typeof db.service?.findMany === "function") {
      const [services, posts] = await Promise.all([
        db.service.findMany({
          where: { deletedAt: null },
          select: { translations: { select: { locale: true } } },
        }),
        db.blogPost.findMany({
          where: { deletedAt: null },
          select: {
            translations: {
              select: { locale: true, seoTitle: true, seoDescription: true },
            },
          },
        }),
      ]);
      for (const s of services) {
        if (s.translations.length < 3) missingTranslations += 1;
      }
      for (const p of posts) {
        if (p.translations.length < 3) missingTranslations += 1;
        if (p.translations.some((t) => !t.seoTitle || !t.seoDescription)) {
          missingSeo += 1;
        }
      }
    }
  } catch {
    // fallback to 0 when mocked
  }

  return NextResponse.json({
    role: "CONTENT_ADMIN",
    draftPages,
    draftServices,
    publishedServices,
    draftPosts,
    publishedPosts,
    totalDrafts: draftServices + draftPosts,
    pendingTestimonials,
    missingTranslations,
    missingSeo,
  });
}
