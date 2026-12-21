import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import {
  PortfolioEditorForm,
  type PortfolioFormValues,
} from "@/components/admin/cms/PortfolioEditorForm";

export default async function AdminPortfolioEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { authorized } = await requireAdminPage("read", "portfolio");
  if (!authorized) return <ForbiddenView />;

  const { id } = await params;

  const mediaAssets = await db.mediaAsset.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const mediaItems = mediaAssets.map((m) => ({
    id: m.id,
    url: m.url,
    caption: m.caption,
    altText: (m.altText as { en?: string; am?: string; om?: string }) ?? {},
  }));

  let initial: PortfolioFormValues = {
    slug: "",
    category: "ORTHODOX_WEDDING",
    eventDate: "",
    location: "",
    status: "DRAFT",
    isFeatured: false,
    clientPermissionGranted: false,
    permissionNote: "",
    mediaIds: [],
    translations: {
      en: {
        title: "",
        descriptionHtml: "",
        concept: "",
        servicesProvidedText: "",
      },
      am: {
        title: "",
        descriptionHtml: "",
        concept: "",
        servicesProvidedText: "",
      },
      om: {
        title: "",
        descriptionHtml: "",
        concept: "",
        servicesProvidedText: "",
      },
    },
  };

  if (id !== "new") {
    const project = await db.portfolioProject.findUnique({
      where: { id },
      include: {
        translations: true,
        media: { orderBy: { order: "asc" } },
      },
    });
    if (!project || project.deletedAt) notFound();

    const getTr = (loc: "en" | "am" | "om") => {
      const tr = project.translations.find((t) => t.locale === loc);
      return {
        title: tr?.title ?? "",
        descriptionHtml: tr?.description ?? "",
        concept: tr?.concept ?? "",
        servicesProvidedText: (tr?.servicesProvided ?? []).join("\n"),
      };
    };

    initial = {
      id: project.id,
      slug: project.slug,
      category: project.category,
      eventDate: project.eventDate
        ? project.eventDate.toISOString().slice(0, 10)
        : "",
      location: project.location ?? "",
      status: project.status,
      isFeatured: project.isFeatured,
      clientPermissionGranted: project.clientPermissionGranted,
      permissionNote: project.permissionNote ?? "",
      mediaIds: project.media.map((m) => m.mediaId),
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
          ? "New Portfolio Project"
          : `Edit Project: ${initial.slug}`}
      </h1>
      <PortfolioEditorForm initial={initial} mediaItems={mediaItems} />
    </div>
  );
}
