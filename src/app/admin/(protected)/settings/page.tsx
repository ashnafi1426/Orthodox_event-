import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { mergeSiteImages } from "@/modules/content/site-images";
import { realTextOrEmpty } from "@/modules/content/placeholder";
import { parseBudgetRanges } from "@/modules/content/site-settings";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { SettingsWorkbench } from "@/components/admin/cms/SettingsWorkbench";

export default async function AdminSettingsPage() {
  const { authorized } = await requireAdminPage("read", "settings");
  if (!authorized) return <ForbiddenView />;

  const [rows, mediaRaw] = await Promise.all([
    db.siteSetting.findMany({
      where: {
        key: {
          in: [
            "contact",
            "social",
            "analytics",
            "footer",
            "site_images",
            "brand_avatar",
            "language_settings",
            "budget_ranges",
          ],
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
  const languageSettings = (byKey.get("language_settings") ?? {}) as Record<
    string,
    string
  >;
  const siteImages = mergeSiteImages(byKey.get("site_images"));
  const brandAvatar = (byKey.get("brand_avatar") ?? {}) as { url?: string };

  const mediaItems = mediaRaw.map((m) => ({
    id: m.id,
    url: m.url,
    caption: m.caption,
    altText: (m.altText as { en?: string; am?: string; om?: string }) ?? {},
  }));

  return (
    <SettingsWorkbench
      generalInitial={{
        address: realTextOrEmpty(contact.address),
        phone: realTextOrEmpty(contact.phone),
        email: realTextOrEmpty(contact.email),
        whatsapp: realTextOrEmpty(contact.whatsapp),
        instagram: realTextOrEmpty(social.instagram),
        facebook: realTextOrEmpty(social.facebook),
        tiktok: realTextOrEmpty(social.tiktok),
        ga4Id: realTextOrEmpty(analytics.ga4Id),
        footerDescription: realTextOrEmpty(footer.description),
        budgetRanges: parseBudgetRanges(byKey.get("budget_ranges")).join("\n"),
      }}
      defaultLocale={languageSettings.defaultLocale ?? "en"}
      siteImages={siteImages}
      mediaItems={mediaItems}
      initialAvatarUrl={brandAvatar.url ?? ""}
    />
  );
}
