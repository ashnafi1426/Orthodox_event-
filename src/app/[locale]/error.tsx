"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/modules/i18n/navigation";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function LocaleErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("errors");
  const tNav = useTranslations("nav");

  return (
    <main className="bg-warm-ivory flex min-h-[65vh] items-center py-20">
      <Container size="narrow" className="text-center">
        <p className="text-royal-wine text-xs font-semibold tracking-[0.22em] uppercase">
          500
        </p>
        <h1 className="text-dark-espresso mt-3 text-4xl font-medium">
          {t("serverErrorTitle")}
        </h1>
        <p className="text-dark-espresso-muted mx-auto mt-4 max-w-md text-base">
          {t("serverErrorBody")}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button type="button" variant="primary" onClick={reset}>
            {t("tryAgain")}
          </Button>
          <Link href="/" className={buttonClasses({ variant: "secondary" })}>
            {tNav("home")}
          </Link>
        </div>
      </Container>
    </main>
  );
}
