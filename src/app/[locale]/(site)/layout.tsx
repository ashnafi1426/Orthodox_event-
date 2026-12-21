import type * as React from "react";
import { db } from "@/lib/db";
import { Header } from "@/components/layout/Header";
import { Footer, type FooterSettingsProps } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settingsRows = await db.siteSetting
    .findMany({
      where: { key: { in: ["contact", "social", "footer"] } },
    })
    .catch(() => []);

  const byKey = new Map(
    settingsRows.map((r) => [r.key, (r.value as Record<string, string>) ?? {}])
  );
  const contact = byKey.get("contact") ?? {};
  const social = byKey.get("social") ?? {};
  const footer = byKey.get("footer") ?? {};

  const footerSettings: FooterSettingsProps = {
    address: contact.address,
    phone: contact.phone,
    email: contact.email,
    instagram: social.instagram,
    facebook: social.facebook,
    tiktok: social.tiktok,
    footerDescription: footer.description,
  };

  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer settings={footerSettings} />
      <WhatsAppButton phoneNumber={contact.whatsapp} />
    </>
  );
}
