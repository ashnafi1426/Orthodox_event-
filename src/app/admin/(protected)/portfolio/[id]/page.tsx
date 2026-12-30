import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { hasDbPermission, requireAdminPage } from "@/modules/auth/guard";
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
  const { authorized, user } = await requireAdminPage("read", "portfolio");
  if (!authorized) return <ForbiddenView />;

  const { id } = await params;

  const [
    recent,
    linked,
    existingProject,
    save,
    publish,
    approveClient,
    upload,
    approveMedia,
  ] = await Promise.all([
    db.mediaAsset.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 60,
      select: {
        id: true,
        url: true,
        type: true,
        clientApproved: true,
        caption: true,
        altText: true,
      },
    }),
    // This project's own files must show even when they are older than that.
    db.mediaAsset.findMany({
      where: { deletedAt: null, projectMedia: { some: { projectId: id } } },
      select: {
        id: true,
        url: true,
        type: true,
        clientApproved: true,
        caption: true,
        altText: true,
      },
    }),
    id !== "new"
      ? db.portfolioProject.findUnique({
          where: { id },
          include: {
            translations: true,
            media: {
              where: { media: { deletedAt: null } },
              orderBy: { order: "asc" },
            },
          },
        })
      : Promise.resolve(null),
    hasDbPermission(user, "portfolio", id === "new" ? "create" : "update"),
    hasDbPermission(user, "portfolio", "publish"),
    hasDbPermission(user, "portfolio", "approve_client"),
    hasDbPermission(user, "gallery", "create"),
    hasDbPermission(user, "gallery", "approve_client"),
  ]);
  const mediaAssets = [
    ...new Map([...linked, ...recent].map((m) => [m.id, m])).values(),
  ];

  const mediaItems = mediaAssets.map((m) => ({
    id: m.id,
    url: m.url,
    type: m.type,
    clientApproved: m.clientApproved,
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
    const project = existingProject;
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
          : `Edit Project: ${initial.translations.en.title || initial.slug}`}
      </h1>
      <PortfolioEditorForm
        initial={initial}
        mediaItems={mediaItems}
        can={{ save, publish, approveClient, upload, approveMedia }}
      />
    </div>
  );
}
