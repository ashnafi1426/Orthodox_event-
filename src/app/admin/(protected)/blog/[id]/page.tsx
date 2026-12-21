import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import {
  BlogEditorForm,
  type BlogFormValues,
} from "@/components/admin/cms/BlogEditorForm";

export default async function AdminBlogEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { authorized } = await requireAdminPage("read", "blog");
  if (!authorized) return <ForbiddenView />;

  const { id } = await params;

  const [categoriesRaw, mediaAssets] = await Promise.all([
    db.blogCategory.findMany({
      where: { deletedAt: null },
      orderBy: { order: "asc" },
      include: { translations: true },
    }),
    db.mediaAsset.findMany({
      where: { deletedAt: null, type: "IMAGE" },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  const categories = categoriesRaw.map((c) => ({
    id: c.id,
    title: c.translations.find((t) => t.locale === "en")?.title ?? c.slug,
  }));

  const mediaItems = mediaAssets.map((m) => ({
    id: m.id,
    url: m.url,
    caption: m.caption,
    altText: (m.altText as { en?: string; am?: string; om?: string }) ?? {},
  }));

  let initial: BlogFormValues = {
    categoryId: categories[0]?.id ?? "",
    slug: "",
    coverImage: "",
    status: "DRAFT",
    kind: "ARTICLE",
    translations: {
      en: {
        title: "",
        excerpt: "",
        bodyHtml: "",
        seoTitle: "",
        seoDescription: "",
      },
      am: {
        title: "",
        excerpt: "",
        bodyHtml: "",
        seoTitle: "",
        seoDescription: "",
      },
      om: {
        title: "",
        excerpt: "",
        bodyHtml: "",
        seoTitle: "",
        seoDescription: "",
      },
    },
  };

  if (id !== "new") {
    const post = await db.blogPost.findUnique({
      where: { id },
      include: { translations: true },
    });
    if (!post || post.deletedAt) notFound();

    const getTr = (loc: "en" | "am" | "om") => {
      const tr = post.translations.find((t) => t.locale === loc);
      const bodyObj = (tr?.body as { html?: string }) ?? {};
      return {
        title: tr?.title ?? "",
        excerpt: tr?.excerpt ?? "",
        bodyHtml: bodyObj.html ?? "",
        seoTitle: tr?.seoTitle ?? "",
        seoDescription: tr?.seoDescription ?? "",
      };
    };

    initial = {
      id: post.id,
      categoryId: post.categoryId,
      slug: post.slug,
      coverImage: post.coverImage ?? "",
      status: post.status,
      kind: post.kind,
      translations: {
        en: getTr("en"),
        am: getTr("am"),
        om: getTr("om"),
      },
    };
  }

  return (
    <div className="space-y-6">
      <h1 className="text-dark-espresso text-3xl font-medium">
        {id === "new" ? "New Resource" : `Edit Resource: ${initial.slug}`}
      </h1>
      <BlogEditorForm
        initial={initial}
        categories={categories}
        mediaItems={mediaItems}
      />
    </div>
  );
}
