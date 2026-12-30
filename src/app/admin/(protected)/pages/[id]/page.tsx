import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { isBuiltInPageKey } from "@/modules/content/page-keys";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import {
  PageEditorForm,
  type PageFormValues,
} from "@/components/admin/cms/PageEditorForm";

export default async function AdminPageEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { authorized } = await requireAdminPage("read", "pages");
  if (!authorized) return <ForbiddenView />;

  const { id } = await params;
  const [mediaAssets, page] = await Promise.all([
    db.mediaAsset.findMany({
      where: { deletedAt: null, type: "IMAGE" },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { id: true, url: true, caption: true, altText: true },
    }),
    id !== "new"
      ? db.page.findUnique({
          where: { id },
          include: { translations: true },
        })
      : Promise.resolve(null),
  ]);

  const mediaItems = mediaAssets.map((m) => ({
    id: m.id,
    url: m.url,
    caption: m.caption,
    altText: (m.altText as { en?: string; am?: string; om?: string }) ?? {},
  }));

  let initial: PageFormValues = {
    key: "",
    slug: "",
    status: "DRAFT",
    heroImage: "",
    translations: {
      en: {
        title: "",
        bodyHtml: "",
        seoTitle: "",
        seoDescription: "",
        ogImage: "",
      },
      am: {
        title: "",
        bodyHtml: "",
        seoTitle: "",
        seoDescription: "",
        ogImage: "",
      },
      om: {
        title: "",
        bodyHtml: "",
        seoTitle: "",
        seoDescription: "",
        ogImage: "",
      },
    },
  };

  if (id !== "new") {
    if (!page || page.deletedAt) notFound();

    const getTr = (loc: "en" | "am" | "om") => {
      const tr = page.translations.find((t) => t.locale === loc);
      const bodyObj = (tr?.body as { html?: string }) ?? {};
      return {
        title: tr?.title ?? "",
        bodyHtml: bodyObj.html ?? "",
        seoTitle: tr?.seoTitle ?? "",
        seoDescription: tr?.seoDescription ?? "",
        ogImage: tr?.ogImage ?? "",
      };
    };

    const sectionsObj = (page.sections as { heroImage?: string }) ?? {};
    initial = {
      id: page.id,
      key: page.key,
      slug: page.slug,
      status: page.status,
      heroImage: sectionsObj.heroImage ?? "",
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
        {id === "new"
          ? "New Page"
          : `Edit Page: ${initial.translations.en.title || initial.key}`}
      </h1>
      <PageEditorForm
        initial={initial}
        mediaItems={mediaItems}
        isBuiltIn={id !== "new" && isBuiltInPageKey(initial.key)}
      />
    </div>
  );
}
