import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { routing, type AppLocale } from "@/modules/i18n/routing";
import { Link } from "@/modules/i18n/navigation";
import {
  parseLayoutConfig,
  type InvitationRenderData,
} from "@/modules/invitations/layout";
import { isValidInvitationPreviewToken } from "@/modules/invitations/preview";
import { InvitationRenderer } from "@/components/invitations/InvitationRenderer";
import { InviteRsvpForm } from "@/components/invitations/InviteRsvpForm";
import { InviteShareBar } from "@/components/invitations/InviteShareBar";
import { parseInvitationDate } from "@/modules/invitations/client-helpers";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";

export const dynamic = "force-dynamic";

const LOCALE_LABELS: Record<AppLocale, string> = {
  en: "English",
  am: "አማርኛ",
  om: "Afaan Oromoo",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const invitation = await db.invitation.findFirst({
    where: { slug, deletedAt: null },
  });

  if (!invitation || invitation.status !== "PUBLISHED") {
    return {
      title: "SEPHÉLIA Digital Invitation",
      robots: { index: false, follow: false },
    };
  }

  const data = invitation.data as unknown as InvitationRenderData;
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
  const ogImageUrl = `${siteUrl}/${resolvedLocale}/invite/${slug}/opengraph-image`;

  return {
    title: `${data.names || "Celebration"} | SEPHÉLIA Digital Invitation`,
    description:
      data.message ||
      [data.date, data.church, data.venue].filter(Boolean).join(" • "),
    robots: { index: false, follow: false },
    openGraph: {
      title: `${data.names || "Celebration"} | SEPHÉLIA`,
      description: [data.date, data.church, data.venue]
        .filter(Boolean)
        .join(" • "),
      url: `${siteUrl}/${resolvedLocale}/invite/${slug}`,
      images: [{ url: ogImageUrl, width: 1200, height: 630 }],
    },
  };
}

export default async function PublicClientInvitePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { locale, slug } = await params;
  const { preview } = await searchParams;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const invitation = await db.invitation.findFirst({
    where: { slug, deletedAt: null },
    include: { template: true },
  });

  const isDraftPreview =
    invitation?.status === "DRAFT" &&
    isValidInvitationPreviewToken(invitation.id, preview);

  if (!invitation || (invitation.status === "DRAFT" && !isDraftPreview)) {
    notFound();
  }

  const t = await getTranslations({
    locale: resolvedLocale,
    namespace: "invite",
  });

  const now = new Date();
  const isExpired = Boolean(invitation.expiresAt && invitation.expiresAt < now);
  const isDisabled = invitation.status === "DISABLED";

  if (isDisabled || isExpired) {
    return (
      <main className="bg-warm-ivory flex min-h-[70vh] items-center justify-center px-4 py-16">
        <div className="border-antique-gold/50 bg-warm-ivory-soft max-w-md rounded-sm border p-8 text-center">
          <p className="text-royal-wine text-xs font-semibold tracking-[0.2em] uppercase">
            SEPHÉLIA
          </p>
          <h1 className="text-dark-espresso mt-3 text-2xl font-medium">
            {isExpired ? t("expiredTitle") : t("disabledTitle")}
          </h1>
          <p className="text-dark-espresso-muted mt-3 text-sm">
            {isExpired ? t("expiredBody") : t("disabledBody")}
          </p>
        </div>
      </main>
    );
  }

  const data = invitation.data as unknown as InvitationRenderData;
  const layoutConfig = parseLayoutConfig(invitation.template.layoutConfig);
  const enabledLocales =
    data.enabledLocales && data.enabledLocales.length > 0
      ? data.enabledLocales
      : [invitation.locale as AppLocale];

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
  const shareUrl = `${siteUrl}/${resolvedLocale}/invite/${invitation.slug}`;
  const rsvpClosed =
    !invitation.rsvpEnabled ||
    Boolean(invitation.rsvpDeadline && invitation.rsvpDeadline < now);

  return (
    <main className="bg-warm-ivory min-h-screen py-10 sm:py-16">
      <Container size="narrow" className="space-y-8">
        {isDraftPreview && (
          <div className="border-antique-gold bg-warm-ivory-soft text-dark-espresso rounded-sm border px-4 py-2.5 text-center text-xs font-medium">
            Draft Preview — This invitation is not yet published to guests.
          </div>
        )}
        {/* Language Toggle if multiple languages enabled */}
        {enabledLocales.length > 1 && (
          <nav
            aria-label={t("languageToggle")}
            className="flex flex-wrap items-center justify-center gap-2"
          >
            {enabledLocales.map((loc) => (
              <Link
                key={loc}
                href={`/invite/${invitation.slug}`}
                locale={loc}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-sm border px-4 py-2 text-xs font-medium transition-colors",
                  loc === resolvedLocale
                    ? "border-royal-wine bg-royal-wine text-warm-ivory"
                    : "border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso hover:border-royal-wine"
                )}
              >
                {LOCALE_LABELS[loc]}
              </Link>
            ))}
          </nav>
        )}

        {/* Rendered Invitation Card */}
        <InvitationRenderer
          locale={resolvedLocale}
          layoutConfig={{
            ...layoutConfig,
            slots: { ...layoutConfig.slots, showRsvpSection: false },
          }}
          data={data}
        />

        {/* Calendar & Sharing */}
        <InviteShareBar
          slug={invitation.slug}
          shareUrl={shareUrl}
          whatsappText={`${data.names || ""} — ${t("whatsappSharePrefix")}`}
          hasCalendarDate={parseInvitationDate(data.date) !== null}
          labels={{
            addToCalendar: t("addToCalendar"),
            shareWhatsApp: t("shareWhatsApp"),
            copyLink: t("copyLink"),
            copied: t("linkCopied"),
            nativeShare: t("nativeShare"),
          }}
        />

        {/* RSVP Section */}
        {rsvpClosed ? (
          <div className="border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso-muted rounded-sm border p-6 text-center text-sm">
            {t("rsvpClosedMessage")}
          </div>
        ) : (
          <InviteRsvpForm
            invitationId={invitation.id}
            locale={resolvedLocale}
            turnstileSiteKey={process.env.TURNSTILE_SITE_KEY}
          />
        )}
      </Container>
    </main>
  );
}
