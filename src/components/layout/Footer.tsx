import * as React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/modules/i18n/navigation";
import { Container } from "@/components/ui/Container";
import { BrandLogo } from "./BrandLogo";

export interface FooterSettingsProps {
  address?: string;
  phone?: string;
  email?: string;
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  footerDescription?: string;
}

function pickSetting(value: string | undefined, fallback: string): string {
  if (!value || !value.trim() || value.includes("[PLACEHOLDER")) {
    return fallback;
  }
  return value.trim();
}

export function Footer({ settings }: { settings?: FooterSettingsProps }) {
  const tNav = useTranslations("nav");
  const tFooter = useTranslations("footer");
  const year = new Date().getFullYear();

  const descriptionText = pickSetting(
    settings?.footerDescription,
    tFooter("description")
  );
  const addressText = pickSetting(settings?.address, tFooter("address"));
  const phoneText = pickSetting(settings?.phone, tFooter("phone"));
  const emailText = pickSetting(settings?.email, tFooter("email"));
  const instagramText = pickSetting(settings?.instagram, tFooter("instagram"));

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

  return (
    <footer className="border-warm-ivory-border bg-dark-espresso text-warm-ivory border-t">
      <Container size="wide" className="py-16 md:py-20">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo tone="light" />
            <p className="text-warm-ivory-muted text-sm leading-relaxed">
              {descriptionText}
            </p>
          </div>

          <div>
            <h2 className="text-antique-gold mb-4 text-sm font-semibold tracking-[0.14em] uppercase">
              {tFooter("navigationHeading")}
            </h2>
            <ul className="space-y-2 text-sm">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-warm-ivory-muted hover:text-warm-ivory inline-flex min-h-11 items-center transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-antique-gold mb-4 text-sm font-semibold tracking-[0.14em] uppercase">
              {tFooter("servicesHeading")}
            </h2>
            <ul className="space-y-2 text-sm">
              {serviceLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-warm-ivory-muted hover:text-warm-ivory inline-flex min-h-11 items-center transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-warm-ivory-muted space-y-3 text-sm">
            <h2 className="text-antique-gold mb-4 text-sm font-semibold tracking-[0.14em] uppercase">
              {tFooter("contactHeading")}
            </h2>
            <p>{addressText}</p>
            <p>{phoneText}</p>
            <p>{emailText}</p>
            <div className="pt-2">
              <p className="text-antique-gold mb-1 text-xs font-semibold tracking-wider uppercase">
                {tFooter("socialHeading")}
              </p>
              <p>{instagramText}</p>
              {settings?.facebook &&
                !settings.facebook.includes("[PLACEHOLDER") && (
                  <p>{settings.facebook}</p>
                )}
              {settings?.tiktok &&
                !settings.tiktok.includes("[PLACEHOLDER") && (
                  <p>{settings.tiktok}</p>
                )}
            </div>
          </div>
        </div>

        <div className="border-warm-ivory/15 text-warm-ivory-muted mt-12 flex flex-col items-start justify-between gap-4 border-t pt-8 text-xs sm:flex-row sm:items-center">
          <p>{tFooter("copyright", { year })}</p>
          <div className="flex flex-wrap gap-6">
            <Link
              href="/privacy"
              className="hover:text-warm-ivory inline-flex min-h-11 items-center"
            >
              {tFooter("privacy")}
            </Link>
            <Link
              href="/terms"
              className="hover:text-warm-ivory inline-flex min-h-11 items-center"
            >
              {tFooter("terms")}
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
