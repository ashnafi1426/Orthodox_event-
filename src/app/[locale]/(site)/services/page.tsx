import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import { getServicesOverview } from "@/modules/services/public-services";
import { buildLocalizedMetadata } from "@/modules/seo/metadata";
import { buildBreadcrumbListJsonLd } from "@/modules/seo/jsonld";
import { Container } from "@/components/ui/Container";
import { SephImage } from "@/components/ui/SephImage";
import { getServiceCategoryImage } from "@/components/sections/home/ServicesSection";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const tServices = await getTranslations({
    locale: resolvedLocale,
    namespace: "services",
  });

  return buildLocalizedMetadata({
    locale: resolvedLocale,
    pathname: "/services",
    title: `${tServices("title")} | SEPHÉLIA Orthodox Events`,
    description: tServices("intro"),
  });
}

export default async function ServicesOverviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const [tNav, tServices, categories] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: "nav" }),
    getTranslations({ locale: resolvedLocale, namespace: "services" }),
    getServicesOverview(resolvedLocale),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: tNav("home"), url: `${siteUrl}/${resolvedLocale}` },
    { name: tNav("services"), url: `${siteUrl}/${resolvedLocale}/services` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <section className="bg-warm-ivory pt-10 pb-16 md:pt-12 md:pb-20">
        <Container>
          <header className="max-w-2xl">
            <p className="text-royal-wine text-xs font-semibold tracking-[0.18em] uppercase">
              {tServices("eyebrow")}
            </p>
            <h1 className="text-dark-espresso mt-2 font-serif text-4xl leading-[1.12] font-medium sm:text-5xl">
              {tServices("title")}
            </h1>
            {tServices("intro") && (
              <p className="text-dark-espresso-muted mt-3 text-base leading-relaxed sm:text-lg">
                {tServices("intro")}
              </p>
            )}
          </header>

          {/* 2 + 3 Editorial Service Category Cards */}
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-6">
            {categories.map((cat, idx) => {
              const isTopRow = idx < 2;
              const imgSrc = getServiceCategoryImage(cat.slug, cat.image);
              return (
                <article
                  key={cat.id}
                  id={cat.slug}
                  className={`group border-warm-ivory-border bg-warm-ivory-soft flex flex-col overflow-hidden rounded-xl border shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                    isTopRow ? "md:col-span-3" : "md:col-span-2"
                  }`}
                >
                  <Link
                    href={`/services/${cat.slug}`}
                    className="bg-warm-ivory-muted relative block aspect-[16/10] w-full overflow-hidden"
                  >
                    {imgSrc ? (
                      <SephImage
                        src={imgSrc}
                        alt={cat.title}
                        fill
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        sizes={
                          isTopRow
                            ? "(max-width: 768px) 100vw, 50vw"
                            : "(max-width: 768px) 100vw, 33vw"
                        }
                      />
                    ) : (
                      <div className="bg-dark-espresso text-warm-ivory-muted flex h-full flex-col justify-between p-6">
                        <span className="text-antique-gold text-[11px] tracking-[0.16em] uppercase">
                          0{idx + 1} / {tServices("photoBriefPrefix")}
                        </span>
                        <p className="text-xs">
                          [PLACEHOLDER – {cat.title} photography, approved by
                          client]
                        </p>
                      </div>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                    <div>
                      <h2 className="text-dark-espresso group-hover:text-royal-wine font-serif text-xl font-medium transition-colors sm:text-2xl">
                        <Link href={`/services/${cat.slug}`}>{cat.title}</Link>
                      </h2>
                      {cat.description && (
                        <p className="text-dark-espresso-muted mt-2 text-sm leading-relaxed">
                          {cat.description}
                        </p>
                      )}

                      {cat.services.length > 0 && (
                        <ul className="border-warm-ivory-border/70 mt-4 space-y-1 border-t pt-3">
                          {cat.services.map((svc) => (
                            <li key={svc.id}>
                              <Link
                                href={`/services/${cat.slug}/${svc.slug}`}
                                className="text-dark-espresso-muted hover:text-royal-wine inline-flex min-h-9 items-center gap-1.5 text-xs font-medium transition-colors"
                              >
                                <span
                                  aria-hidden="true"
                                  className="text-antique-gold"
                                >
                                  •
                                </span>
                                <span>{svc.title}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="pt-1">
                      <Link
                        href={`/services/${cat.slug}`}
                        className="text-royal-wine inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
                      >
                        <span>View service</span>
                        <ArrowRight
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                        />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>
    </>
  );
}
