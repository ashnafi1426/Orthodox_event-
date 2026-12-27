import type { Metadata } from "next";
import type * as React from "react";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { ToastProvider } from "@/components/admin/ToastContext";
import { AdminI18nProvider } from "@/components/admin/AdminI18nContext";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// The CSP nonce changes on every request, so no admin page may be prerendered.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Console | SEPHÉLIA Orthodox Events",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${cormorantGaramond.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="bg-warm-ivory/60 text-dark-espresso min-h-full font-sans">
        <AdminI18nProvider>
          <ToastProvider>{children}</ToastProvider>
        </AdminI18nProvider>
      </body>
    </html>
  );
}
