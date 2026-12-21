import type { Metadata } from "next";
import type * as React from "react";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { ToastProvider } from "@/components/admin/ToastContext";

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
      <body className="bg-warm-ivory text-dark-espresso min-h-full">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
