import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { mergeSiteImages } from "@/modules/content/site-images";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { GeneralSettingsForm } from "@/components/admin/cms/SettingsEditorForm";
import { SiteImagesForm } from "@/components/admin/cms/SiteImagesForm";

export default async function AdminSettingsPage() {
  const { authorized, user } = await requireAdminPage("read", "settings");
  if (!authorized || user.role !== "SUPER_ADMIN") return <ForbiddenView />;

  const [rows, mediaRaw] = await Promise.all([
    db.siteSetting.findMany({
      where: {
        key: {
          in: ["contact", "social", "analytics", "footer", "site_images"],
        },
      },
    }),
    db.mediaAsset.findMany({
      where: { deletedAt: null, type: "IMAGE" },
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
  ]);

  const byKey = new Map(
    rows.map((r) => [r.key, (r.value as Record<string, unknown>) ?? {}])
  );
  const contact = (byKey.get("contact") ?? {}) as Record<string, string>;
  const social = (byKey.get("social") ?? {}) as Record<string, string>;
  const analytics = (byKey.get("analytics") ?? {}) as Record<string, string>;
  const footer = (byKey.get("footer") ?? {}) as Record<string, string>;
  const siteImages = mergeSiteImages(byKey.get("site_images"));

  const mediaItems = mediaRaw.map((m) => ({
    id: m.id,
    url: m.url,
    caption: m.caption,
    altText: (m.altText as { en?: string; am?: string; om?: string }) ?? {},
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl">
          Site Settings
        </h1>
        <p className="text-dark-espresso-muted mt-1 text-sm">
          Contact details, social links, WhatsApp, analytics, footer text, and
          dynamic page images.
        </p>
      </div>
      <GeneralSettingsForm
        initial={{
          address: contact.address ?? "",
          phone: contact.phone ?? "",
          email: contact.email ?? "",
          whatsapp: contact.whatsapp ?? "",
          instagram: social.instagram ?? "",
          facebook: social.facebook ?? "",
          tiktok: social.tiktok ?? "",
          ga4Id: analytics.ga4Id ?? "",
          footerDescription: footer.description ?? "",
        }}
      />
      <SiteImagesForm initial={siteImages} mediaItems={mediaItems} />
    </div>
  );
}
