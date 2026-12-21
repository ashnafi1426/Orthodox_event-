import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { redirect } from "@/modules/i18n/navigation";
import { getServicesOverview } from "@/modules/services/public-services";

export default async function ServiceCategoryRedirectPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  const { locale, category } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const categories = await getServicesOverview(resolvedLocale);
  const match = categories.find((c) => c.slug === category);
  if (!match) {
    notFound();
  }

  const firstService = match.services[0];
  if (firstService) {
    redirect({
      href: `/services/${match.slug}/${firstService.slug}`,
      locale: resolvedLocale,
    });
  }

  redirect({
    href: `/services#${match.slug}`,
    locale: resolvedLocale,
  });
}
