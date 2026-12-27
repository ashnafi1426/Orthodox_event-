import * as React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/modules/i18n/navigation";
import type { PublicSiteSettings } from "@/modules/content/site-settings";
import { Container } from "@/components/ui/Container";
import { BrandLogo } from "./BrandLogo";
import { CookieSettingsButton } from "./CookieConsentAndAnalytics";

export type FooterSettingsProps = Partial<PublicSiteSettings>;

const LINK_CLASS =
  "text-espresso/80 hover:text-wine inline-flex min-h-11 items-center transition-colors";

export function Footer({ settings = {} }: { settings?: FooterSettingsProps }) {
  const tNav = useTranslations("nav");
  const tFooter = useTranslations("footer");
  const year = new Date().getFullYear();

  const navLinks = [
    { href: "/", label: tNav("home") },
    { href: "/about", label: tNav("about") },
    { href: "/portfolio", label: tNav("portfolio") },
    { href: "/resources", label: tNav("resources") },
    { href: "/contact", label: tNav("contact") },
  ];

  const serviceLinks = [
    { href: "/services", label: tNav("services") },
    { href: "/weddings", label: tNav("weddings") },
    { href: "/orthodox-celebrations", label: tNav("celebrations") },
    { href: "/invitations", label: tNav("invitations") },
  ];

  const socialLinks = [
    { label: "Instagram", href: settings.instagram },
    { label: "Facebook", href: settings.facebook },
    { label: "TikTok", href: settings.tiktok },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

  const hasDirectContact = Boolean(
    settings.address || settings.phone || settings.email
  );

  const renderLinks = (links: typeof navLinks) => (
    <ul className="text-sm lg:space-y-1">
      {links.map((link) => (
        <li key={link.href}>
          <Link href={link.href} className={LINK_CLASS}>
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <footer className="bg-warm-ivory-soft border-espresso/10 text-espresso border-t">
      <Container className="py-12 md:py-16 lg:py-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1.2fr_1.2fr] lg:gap-12">
          <div className="col-span-full max-w-md space-y-4 lg:col-span-1">
            <BrandLogo tone="dark" />
            <p className="text-espresso/80 text-sm leading-relaxed">
              {settings.footerDescription || tFooter("description")}
            </p>
          </div>

          <div>
            <h2 className="text-espresso mb-4 text-lg font-semibold">
              {tFooter("navigationHeading")}
            </h2>
            {renderLinks(navLinks)}
          </div>

          <div>
            <h2 className="text-espresso mb-4 text-lg font-semibold">
              {tFooter("servicesHeading")}
            </h2>
            {renderLinks(serviceLinks)}
          </div>

          <div className="text-espresso/80 col-span-full text-sm break-words md:col-span-1">
            <h2 className="text-espresso mb-4 text-lg font-semibold">
              {tFooter("contactHeading")}
            </h2>
            {settings.address && (
              <p className="mb-2 leading-relaxed">{settings.address}</p>
            )}
            <ul className="space-y-2">
              {settings.phone && (
                <li>
                  <a
                    href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                    className={LINK_CLASS}
                  >
                    {settings.phone}
                  </a>
                </li>
              )}
              {settings.email && (
                <li>
                  <a href={`mailto:${settings.email}`} className={LINK_CLASS}>
                    {settings.email}
                  </a>
                </li>
              )}
              {!hasDirectContact && (
                <li>
                  <Link href="/contact" className={LINK_CLASS}>
                    {tNav("contact")}
                  </Link>
                </li>
              )}
            </ul>
            {socialLinks.length > 0 && (
              <div className="pt-4">
                <p className="text-espresso mb-1 text-xs font-semibold tracking-wider uppercase">
                  {tFooter("socialHeading")}
                </p>
                <ul className="flex flex-wrap gap-x-5">
                  {socialLinks.map((social) => (
                    <li key={social.label}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={LINK_CLASS}
                      >
                        {social.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="border-espresso/15 text-espresso/80 mt-12 flex flex-col items-start justify-between gap-4 border-t pt-8 text-xs sm:flex-row sm:items-center">
          <p>{tFooter("copyright", { year })}</p>
          <div className="flex flex-wrap gap-x-6">
            <Link href="/privacy" className={LINK_CLASS}>
              {tFooter("privacy")}
            </Link>
            <Link href="/terms" className={LINK_CLASS}>
              {tFooter("terms")}
            </Link>
            {settings.ga4Id && (
              <CookieSettingsButton
                label={tFooter("cookieSettings")}
                className={`${LINK_CLASS} cursor-pointer`}
              />
            )}
          </div>
        </div>
      </Container>
    </footer>
  );
}
