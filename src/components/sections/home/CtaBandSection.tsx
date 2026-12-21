import { Link } from "@/modules/i18n/navigation";
import { Container } from "@/components/ui/Container";

export interface CtaBandSectionProps {
  heading: string;
  body: string;
  buttonLabel: string;
}

export function CtaBandSection({
  heading,
  body,
  buttonLabel,
}: CtaBandSectionProps) {
  const whatsappRaw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const whatsappDigits = whatsappRaw.replace(/[^\d]/g, "");

  return (
    <section className="bg-royal-wine text-warm-ivory py-16 md:py-24">
      <Container size="narrow" className="text-center">
        <h2 className="text-warm-ivory font-serif text-3xl font-medium sm:text-4xl lg:text-5xl">
          {heading}
        </h2>
        <p className="text-warm-ivory/85 mx-auto mt-4 max-w-xl text-base sm:text-lg">
          {body}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/contact#consultation"
            className="bg-warm-ivory text-royal-wine hover:bg-warm-ivory-muted inline-flex min-h-11 items-center justify-center rounded-md px-6 py-3 text-sm font-medium transition-colors"
          >
            {buttonLabel}
          </Link>
          {whatsappDigits && (
            <a
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="border-warm-ivory/60 text-warm-ivory hover:bg-warm-ivory/10 inline-flex min-h-11 items-center justify-center rounded-md border px-6 py-3 text-sm font-medium transition-colors"
            >
              Chat on WhatsApp
            </a>
          )}
        </div>
      </Container>
    </section>
  );
}
