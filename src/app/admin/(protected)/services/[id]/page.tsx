import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import {
  ServiceEditorForm,
  type ServiceFormValues,
} from "@/components/admin/cms/ServiceEditorForm";

export default async function AdminServiceEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { authorized } = await requireAdminPage("read", "services");
  if (!authorized) return <ForbiddenView />;

  const { id } = await params;

  const [categoriesRaw, mediaAssets, existingService] = await Promise.all([
    db.serviceCategory.findMany({
      where: { deletedAt: null },
      orderBy: { order: "asc" },
      include: { translations: true },
    }),
    db.mediaAsset.findMany({
      where: { deletedAt: null, type: "IMAGE" },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { id: true, url: true, caption: true, altText: true },
    }),
    id !== "new"
      ? db.service.findUnique({
          where: { id },
          include: { translations: true },
        })
      : Promise.resolve(null),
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

  let initial: ServiceFormValues = {
    categoryId: categories[0]?.id ?? "",
    slug: "",
    order: 0,
    isFeatured: false,
    heroImage: "",
    photos: [],
    status: "DRAFT",
    translations: {
      en: {
        title: "",
        summary: "",
        descriptionHtml: "",
        inclusionsText: "",
        processStepsText: "",
        faqsText: "",
        inquiryLabel: "",
      },
      am: {
        title: "",
        summary: "",
        descriptionHtml: "",
        inclusionsText: "",
        processStepsText: "",
        faqsText: "",
        inquiryLabel: "",
      },
      om: {
        title: "",
        summary: "",
        descriptionHtml: "",
        inclusionsText: "",
        processStepsText: "",
        faqsText: "",
        inquiryLabel: "",
      },
    },
  };

  if (id !== "new") {
    const svc = existingService;
    if (!svc || svc.deletedAt) notFound();

    const getTr = (loc: "en" | "am" | "om") => {
      const tr = svc.translations.find((t) => t.locale === loc);
      const steps =
        (tr?.processSteps as Array<{ title: string; description: string }>) ??
        [];
      const faqs =
        (tr?.faqs as Array<{ question: string; answer: string }>) ?? [];
      return {
        title: tr?.title ?? "",
        summary: tr?.summary ?? "",
        descriptionHtml: tr?.description ?? "",
        inclusionsText: (tr?.inclusions ?? []).join("\n"),
        processStepsText: steps
          .map((s) => `${s.title} | ${s.description}`)
          .join("\n"),
        faqsText: faqs.map((f) => `${f.question} | ${f.answer}`).join("\n"),
        inquiryLabel: tr?.inquiryLabel ?? "",
      };
    };

    initial = {
      id: svc.id,
      categoryId: svc.categoryId,
      slug: svc.slug,
      order: svc.order,
      isFeatured: svc.isFeatured,
      heroImage: svc.heroImage ?? "",
      photos: svc.photos,
      status: svc.status,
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
        {id === "new" ? "New Service" : `Edit Service: ${initial.slug}`}
      </h1>
      <ServiceEditorForm
        initial={initial}
        categories={categories}
        mediaItems={mediaItems}
      />
    </div>
  );
}
