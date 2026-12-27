import { db } from "@/lib/db";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import {
  RedirectManager,
  type RedirectRule,
} from "@/components/admin/cms/RedirectManager";
import { SeoSettingsForm } from "@/components/admin/cms/SettingsEditorForm";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  const { authorized } = await requireAdminPage("read", "seo");
  if (!authorized) return <ForbiddenView />;
  const { t } = await getServerAdminI18n();

  const [seoSetting, redirectSetting] = await Promise.all([
    db.siteSetting.findUnique({ where: { key: "seo" } }),
    db.siteSetting.findUnique({ where: { key: "redirects" } }),
  ]);

  const val =
    (seoSetting?.value as {
      defaultTitle?: string;
      defaultDescription?: string;
      googleSiteVerification?: string;
    }) ?? {};

  const redirects =
    (redirectSetting?.value as { items?: RedirectRule[] } | null)?.items ?? [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl">
          {t("seo.title", "Global SEO & Redirects")}
        </h1>
        <p className="text-dark-espresso-muted mt-1 text-sm">
          {t(
            "seo.subtitle",
            "Manage page titles, meta descriptions, and search visibility across locales."
          )}
        </p>
      </div>

      <SeoSettingsForm
        initial={{
          defaultTitle: val.defaultTitle ?? "SEPHÉLIA Orthodox Events",
          defaultDescription: val.defaultDescription ?? "",
          googleSiteVerification: val.googleSiteVerification ?? "",
        }}
      />

      <RedirectManager initial={redirects} />
    </div>
  );
}
