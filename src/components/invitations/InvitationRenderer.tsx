import { Calendar, Clock, Church, MapPin } from "lucide-react";
import type { AppLocale } from "@/modules/i18n/routing";
import type {
  InvitationLayoutConfig,
  InvitationRenderData,
} from "@/modules/invitations/layout";
import { cn } from "@/lib/cn";

export interface InvitationRendererProps {
  locale: AppLocale;
  layoutConfig: InvitationLayoutConfig;
  data: InvitationRenderData;
  labels?: {
    eyebrow?: string;
    eyebrowGeneral?: string;
    churchLabel?: string;
    venueLabel?: string;
    mapButton?: string;
    rsvpHeading?: string;
    rsvpPlaceholder?: string;
  };
  className?: string;
}

const DEFAULT_LABELS: Record<
  AppLocale,
  {
    eyebrow: string;
    /** Used when the design has no church part, for example a birthday. */
    eyebrowGeneral: string;
    churchLabel: string;
    venueLabel: string;
    mapButton: string;
    rsvpHeading: string;
    rsvpPlaceholder: string;
  }
> = {
  en: {
    eyebrow: "Sacred Invitation",
    eyebrowGeneral: "You Are Invited",
    churchLabel: "Church Ceremony",
    venueLabel: "Reception Venue",
    mapButton: "View Location Map",
    rsvpHeading: "Kindly Respond",
    rsvpPlaceholder: "Interactive RSVP form appears on published invitations",
  },
  am: {
    eyebrow: "የክብር ጥሪ",
    eyebrowGeneral: "የጥሪ ካርድ",
    churchLabel: "የቤተ ክርስቲያን ሥርዓት",
    venueLabel: "የግብዣ አዳራሽ",
    mapButton: "አቅጣጫ በካርታ ይመልከቱ",
    rsvpHeading: "መገኘትዎን ያሳውቁ",
    rsvpPlaceholder: "የRSVP መሙያ ቅጽ በታተመው የጥሪ ገጽ ላይ ይታያል",
  },
  om: {
    eyebrow: "Waamicha Kabajamaa",
    eyebrowGeneral: "Isin Affeerraa",
    churchLabel: "Sirna Mana Kiristaanaa",
    venueLabel: "Bakka Affeerraa",
    mapButton: "Kaartaa Iddoo Ilaali",
    rsvpHeading: "Argamuu Keessan Beeksisaa",
    rsvpPlaceholder:
      "Unka deebii RSVP fuula waamichaa maxxanfame irratti mul'ata",
  },
};

export function InvitationRenderer({
  locale,
  layoutConfig,
  data,
  labels,
  className,
}: InvitationRendererProps) {
  const l = { ...DEFAULT_LABELS[locale], ...labels };
  const isAmharic = locale === "am";
  const { theme, layoutVariant, slots } = layoutConfig;

  const isEspresso = theme === "espresso-gold";
  const isWineHeader = theme === "wine-ivory";

  const outerClasses = cn(
    "w-full overflow-hidden rounded-sm border shadow-sm transition-colors",
    isEspresso
      ? "border-antique-gold/60 bg-dark-espresso text-warm-ivory"
      : "border-antique-gold/50 bg-warm-ivory text-dark-espresso",
    isAmharic && "leading-[1.8]",
    className
  );

  const photosToShow = slots.showPhotos
    ? (data.photos ?? []).slice(0, slots.maxPhotos)
    : [];

  return (
    <article
      lang={locale}
      data-invitation-theme={theme}
      data-invitation-variant={layoutVariant}
      className={outerClasses}
    >
      {/* Header Band */}
      <header
        className={cn(
          "px-6 py-8 text-center sm:px-10 sm:py-10",
          isWineHeader && "bg-royal-wine text-warm-ivory",
          !isWineHeader &&
            layoutVariant === "ceremonial-arch" &&
            "border-antique-gold/40 border-b"
        )}
      >
        <p
          className={cn(
            "text-xs font-semibold tracking-[0.22em] uppercase",
            isWineHeader
              ? "text-warm-ivory/90"
              : isEspresso
                ? "text-antique-gold"
                : "text-royal-wine"
          )}
        >
          {layoutConfig.headerEyebrow ||
            (slots.showChurch ? l.eyebrow : l.eyebrowGeneral)}
        </p>

        {slots.showNames && (
          <h2
            className={cn(
              "mt-4 font-medium tracking-tight",
              isAmharic
                ? "text-2xl leading-[1.5] sm:text-3xl"
                : "font-heading text-3xl sm:text-4xl",
              isWineHeader
                ? "text-warm-ivory"
                : isEspresso
                  ? "text-warm-ivory"
                  : "text-royal-wine"
            )}
          >
            {data.names}
          </h2>
        )}

        <div
          aria-hidden="true"
          className={cn(
            "mx-auto mt-5 h-px w-20",
            isWineHeader ? "bg-warm-ivory/40" : "bg-antique-gold"
          )}
        />
      </header>

      {/* Body */}
      <div
        className={cn(
          "px-6 py-8 sm:px-10",
          layoutVariant === "split-portrait" &&
            photosToShow.length > 0 &&
            "grid grid-cols-1 items-center gap-8 md:grid-cols-12"
        )}
      >
        {/* Optional Photos */}
        {photosToShow.length > 0 && (
          <div
            className={cn(
              "mb-6 grid gap-3",
              photosToShow.length > 1 ? "grid-cols-2" : "grid-cols-1",
              layoutVariant === "split-portrait" && "mb-0 md:col-span-5"
            )}
          >
            {photosToShow.map((src, idx) => (
              <div
                key={`${src}-${idx}`}
                className="border-antique-gold/40 bg-warm-ivory-soft overflow-hidden rounded-sm border"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${data.names} (${idx + 1})`}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            ))}
          </div>
        )}

        <div
          className={cn(
            "space-y-6 text-center",
            layoutVariant === "split-portrait" &&
              photosToShow.length > 0 &&
              "md:col-span-7 md:text-left"
          )}
        >
          {slots.showMessage && data.message && (
            <p
              className={cn(
                "mx-auto max-w-xl text-base",
                isAmharic ? "leading-[1.85]" : "leading-relaxed",
                isEspresso ? "text-warm-ivory/90" : "text-dark-espresso-muted"
              )}
            >
              {data.message}
            </p>
          )}

          {/* Details Card */}
          <div
            className={cn(
              "grid grid-cols-1 gap-4 rounded-sm border p-5 text-left sm:grid-cols-2",
              isEspresso
                ? "border-antique-gold/30 bg-dark-espresso-soft"
                : "border-warm-ivory-border bg-warm-ivory-soft"
            )}
          >
            {slots.showDateTime && (
              <div className="flex items-start gap-3">
                <Calendar
                  className={cn(
                    "mt-0.5 h-4 w-4 shrink-0",
                    isEspresso ? "text-antique-gold" : "text-royal-wine"
                  )}
                  aria-hidden="true"
                />
                <div className="min-w-0 text-sm">
                  <p className="font-semibold">{data.date}</p>
                  {data.ethiopianDateNote && (
                    <p
                      className={cn(
                        "mt-0.5 text-xs",
                        isEspresso
                          ? "text-warm-ivory/75"
                          : "text-dark-espresso-muted"
                      )}
                    >
                      {data.ethiopianDateNote}
                    </p>
                  )}
                  {data.time && (
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{data.time}</span>
                    </p>
                  )}
                </div>
              </div>
            )}

            {slots.showChurch && data.church && (
              <div className="flex items-start gap-3">
                <Church
                  className={cn(
                    "mt-0.5 h-4 w-4 shrink-0",
                    isEspresso ? "text-antique-gold" : "text-royal-wine"
                  )}
                  aria-hidden="true"
                />
                <div className="min-w-0 text-sm">
                  <p className="text-xs font-semibold tracking-wider uppercase opacity-80">
                    {l.churchLabel}
                  </p>
                  <p className="mt-0.5 font-medium">{data.church}</p>
                </div>
              </div>
            )}

            {slots.showVenue && data.venue && (
              <div className="flex items-start gap-3 sm:col-span-2">
                <MapPin
                  className={cn(
                    "mt-0.5 h-4 w-4 shrink-0",
                    isEspresso ? "text-antique-gold" : "text-royal-wine"
                  )}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="text-xs font-semibold tracking-wider uppercase opacity-80">
                    {l.venueLabel}
                  </p>
                  <p className="mt-0.5 font-medium">{data.venue}</p>
                  {slots.showMapLink && data.mapUrl && (
                    <a
                      href={data.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "mt-2 inline-flex min-h-11 items-center gap-2 rounded-sm border px-4 py-2 text-xs font-medium transition-colors",
                        isEspresso
                          ? "border-antique-gold/60 text-warm-ivory hover:bg-antique-gold/15"
                          : "border-royal-wine text-royal-wine hover:bg-royal-wine-tint"
                      )}
                    >
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{l.mapButton}</span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {slots.showRsvpSection && (
            <div
              className={cn(
                "rounded-sm border border-dashed p-5 text-center",
                isEspresso
                  ? "border-antique-gold/40 bg-dark-espresso-soft/50"
                  : "border-antique-gold/60 bg-warm-ivory-soft/70"
              )}
            >
              <p
                className={cn(
                  "text-sm font-semibold",
                  isEspresso ? "text-antique-gold" : "text-royal-wine"
                )}
              >
                {layoutConfig.rsvpHeading || l.rsvpHeading}
              </p>
              <p
                className={cn(
                  "mt-1 text-xs",
                  isEspresso ? "text-warm-ivory/75" : "text-dark-espresso-muted"
                )}
              >
                {l.rsvpPlaceholder}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Subtle Footer */}
      <footer
        className={cn(
          "border-t px-6 py-3 text-center text-xs tracking-[0.16em] uppercase",
          isEspresso
            ? "border-antique-gold/25 text-warm-ivory/65"
            : "border-warm-ivory-border text-dark-espresso-muted"
        )}
      >
        SEPHÉLIA
      </footer>
    </article>
  );
}
