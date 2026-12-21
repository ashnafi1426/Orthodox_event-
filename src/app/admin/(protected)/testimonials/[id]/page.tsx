import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import {
  TestimonialEditorForm,
  type TestimonialFormValues,
} from "@/components/admin/cms/TestimonialEditorForm";

export default async function AdminTestimonialEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { authorized } = await requireAdminPage("read", "testimonials");
  if (!authorized) return <ForbiddenView />;

  const { id } = await params;

  let initial: TestimonialFormValues = {
    authorName: "",
    eventType: "",
    approved: false,
    consentGiven: false,
    order: 0,
    translations: {
      en: { quote: "", location: "" },
      am: { quote: "", location: "" },
      om: { quote: "", location: "" },
    },
  };

  if (id !== "new") {
    const item = await db.testimonial.findUnique({
      where: { id },
      include: { translations: true },
    });
    if (!item || item.deletedAt) notFound();

    const getTr = (loc: "en" | "am" | "om") => {
      const tr = item.translations.find((t) => t.locale === loc);
      return { quote: tr?.quote ?? "", location: tr?.location ?? "" };
    };

    initial = {
      id: item.id,
      authorName: item.authorName,
      eventType: item.eventType,
      approved: item.approved,
      consentGiven: item.consentGiven,
      order: item.order,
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
          ? "New Testimonial"
          : `Edit Testimonial: ${initial.authorName}`}
      </h1>
      <TestimonialEditorForm initial={initial} />
    </div>
  );
}
