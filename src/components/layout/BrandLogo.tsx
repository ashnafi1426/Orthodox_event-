import * as React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/modules/i18n/navigation";
import { cn } from "@/lib/cn";
import sepheliaLogo from "../../../public/brand/sephelia-logo.jpg";

export interface BrandLogoProps {
  tone?: "dark" | "light";
  className?: string;
}

/**
 * Official SEPHÉLIA wordmark imported from /public/brand/sephelia-logo.jpg.
 */
export function BrandLogo({ tone = "dark", className }: BrandLogoProps) {
  const t = useTranslations("common");
  const isLight = tone === "light";

  return (
    <Link
      href="/"
      className={cn(
        "inline-flex min-h-11 items-center rounded-sm px-1 py-1",
        isLight && "bg-warm-ivory rounded-md px-3 py-1.5",
        className
      )}
    >
      <Image
        src={sepheliaLogo}
        alt={t("brandName")}
        priority
        className="h-7 w-auto object-contain mix-blend-multiply brightness-[1.1] contrast-[1.12] min-[390px]:h-8 sm:h-12"
      />
    </Link>
  );
}
