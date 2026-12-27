"use client";

import * as React from "react";
import {
  CalendarPlus,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Send,
  Share2,
} from "lucide-react";
import { trackEvent } from "@/lib/analytics";

export interface InviteShareBarProps {
  slug: string;
  shareUrl: string;
  whatsappText: string;
  mapUrl?: string | null;
  mapLabel?: string;
  /** False when the invitation date cannot be written to a calendar file. */
  hasCalendarDate?: boolean;
  labels: {
    addToCalendar: string;
    shareWhatsApp: string;
    copyLink: string;
    copied: string;
    nativeShare: string;
  };
}

export function InviteShareBar({
  slug,
  shareUrl,
  whatsappText,
  mapUrl,
  mapLabel = "View Location Map",
  hasCalendarDate = true,
  labels,
}: InviteShareBarProps) {
  const [copied, setCopied] = React.useState(false);
  const canNativeShare = React.useSyncExternalStore(
    () => () => {},
    () => typeof navigator !== "undefined" && Boolean(navigator.share),
    () => false
  );

  React.useEffect(() => {
    trackEvent("invitation_view", { slug });
  }, [slug]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({ text: whatsappText, url: shareUrl });
    } catch {
      // User cancelled share sheet
    }
  };

  const waHref = `https://wa.me/?text=${encodeURIComponent(
    `${whatsappText} ${shareUrl}`
  )}`;
  const tgHref = `https://t.me/share/url?url=${encodeURIComponent(
    shareUrl
  )}&text=${encodeURIComponent(whatsappText)}`;

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {mapUrl && (
        <a
          href={mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="border-espresso bg-ivory text-espresso hover:bg-espresso/5 focus-visible:ring-wine inline-flex min-h-11 items-center gap-2 rounded-sm border px-4 py-2 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          <MapPin className="h-4 w-4" aria-hidden="true" />
          <span>{mapLabel}</span>
        </a>
      )}

      {hasCalendarDate && (
        <a
          href={`/api/invite/${slug}/ics`}
          className="border-espresso bg-ivory text-espresso hover:bg-espresso/5 focus-visible:ring-wine inline-flex min-h-11 items-center gap-2 rounded-sm border px-4 py-2 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          <span>{labels.addToCalendar}</span>
        </a>
      )}

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent("whatsapp_click", { source: "invite_share" })}
        className="border-espresso bg-ivory text-espresso hover:bg-espresso/5 focus-visible:ring-wine inline-flex min-h-11 items-center gap-2 rounded-sm border px-4 py-2 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        <span>{labels.shareWhatsApp}</span>
      </a>

      <a
        href={tgHref}
        target="_blank"
        rel="noopener noreferrer"
        className="border-espresso bg-ivory text-espresso hover:bg-espresso/5 focus-visible:ring-wine inline-flex min-h-11 items-center gap-2 rounded-sm border px-4 py-2 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>Telegram</span>
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="border-espresso/55 bg-ivory text-espresso hover:bg-espresso/5 focus-visible:ring-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border px-4 py-2 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        {copied ? (
          <Check className="text-wine h-4 w-4" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{copied ? labels.copied : labels.copyLink}</span>
      </button>

      {canNativeShare && (
        <button
          type="button"
          onClick={handleNativeShare}
          className="border-espresso/55 bg-ivory text-espresso hover:bg-espresso/5 focus-visible:ring-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border px-4 py-2 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          <span>{labels.nativeShare}</span>
        </button>
      )}
    </div>
  );
}
