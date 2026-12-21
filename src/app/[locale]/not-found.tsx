import { useTranslations } from "next-intl";
import { Link } from "@/modules/i18n/navigation";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function LocaleNotFoundPage() {
  const t = useTranslations("errors");
  const tNav = useTranslations("nav");

  return (
    <main className="bg-warm-ivory flex min-h-[65vh] items-center py-20">
      <Container size="narrow" className="text-center">
        <p className="text-royal-wine text-xs font-semibold tracking-[0.22em] uppercase">
          404
        </p>
        <h1 className="text-dark-espresso mt-3 text-4xl font-medium">
          {t("notFoundTitle")}
        </h1>
        <p className="text-dark-espresso-muted mx-auto mt-4 max-w-md text-base">
          {t("notFoundBody")}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/" className={buttonClasses({ variant: "primary" })}>
            {tNav("home")}
          </Link>
          <Link
            href="/contact"
            className={buttonClasses({ variant: "secondary" })}
          >
            {tNav("contact")}
          </Link>
        </div>
      </Container>
    </main>
  );
}
