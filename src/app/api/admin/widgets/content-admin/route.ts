import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireApiPermission } from "@/modules/auth/guard";

export async function GET() {
  const perm = await requireApiPermission("pages", "READ");
  if (!perm.ok) return perm.response;

  const [draftPages, draftServices, draftPosts, pendingTestimonials] =
    await Promise.all([
      db.page.count({ where: { status: "DRAFT", deletedAt: null } }),
      db.service.count({ where: { status: "DRAFT", deletedAt: null } }),
      db.blogPost.count({ where: { status: "DRAFT", deletedAt: null } }),
      db.testimonial.count({
        where: {
          deletedAt: null,
          OR: [{ approved: false }, { consentGiven: false }],
        },
      }),
    ]);

  return NextResponse.json({
    role: "CONTENT_ADMIN",
    draftPages,
    draftServices,
    draftPosts,
    totalDrafts: draftPages + draftServices + draftPosts,
    pendingTestimonials,
  });
}
