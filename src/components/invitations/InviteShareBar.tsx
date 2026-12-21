"use client";

import * as React from "react";
import { CalendarPlus, Check, Copy, MessageCircle, Share2 } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

export interface InviteShareBarProps {
  slug: string;
  shareUrl: string;
  whatsappText: string;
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

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <a
        href={`/api/invite/${slug}/ics`}
        className="border-royal-wine bg-warm-ivory text-royal-wine hover:bg-royal-wine-tint inline-flex min-h-11 items-center gap-2 rounded-sm border px-4 py-2 text-xs font-medium transition-colors"
      >
        <CalendarPlus className="h-4 w-4" aria-hidden="true" />
        <span>{labels.addToCalendar}</span>
      </a>

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent("whatsapp_click", { source: "invite_share" })}
        className="bg-royal-wine text-warm-ivory hover:bg-royal-wine-hover inline-flex min-h-11 items-center gap-2 rounded-sm px-4 py-2 text-xs font-medium transition-colors"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        <span>{labels.shareWhatsApp}</span>
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso hover:border-royal-wine inline-flex min-h-11 items-center gap-2 rounded-sm border px-4 py-2 text-xs font-medium transition-colors"
      >
        {copied ? (
          <Check className="text-royal-wine h-4 w-4" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{copied ? labels.copied : labels.copyLink}</span>
      </button>

      {canNativeShare && (
        <button
          type="button"
          onClick={handleNativeShare}
          className="border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso hover:border-royal-wine inline-flex min-h-11 items-center gap-2 rounded-sm border px-4 py-2 text-xs font-medium transition-colors"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          <span>{labels.nativeShare}</span>
        </button>
      )}
    </div>
  );
}
