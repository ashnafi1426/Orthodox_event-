"use client";

import * as React from "react";
import { Check, Copy, Printer, Share2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface ResourceActionsBarProps {
  title: string;
  isChecklist: boolean;
  printLabel: string;
  shareWhatsAppLabel: string;
  copyLinkLabel: string;
  copiedLabel: string;
}

export function ResourceActionsBar({
  title,
  isChecklist,
  printLabel,
  shareWhatsAppLabel,
  copyLinkLabel,
  copiedLabel,
}: ResourceActionsBarProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

  const handleWhatsAppShare = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(
      `${title} — ${window.location.href}`
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex flex-wrap gap-3">
      {isChecklist && (
        <Button variant="primary" onClick={() => window.print()}>
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>{printLabel}</span>
        </Button>
      )}
      <Button variant="secondary" onClick={handleWhatsAppShare}>
        <Share2 className="h-4 w-4" aria-hidden="true" />
        <span>{shareWhatsAppLabel}</span>
      </Button>
      <Button variant="ghost" onClick={handleCopy}>
        {copied ? (
          <Check className="text-royal-wine h-4 w-4" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{copied ? copiedLabel : copyLinkLabel}</span>
      </Button>
    </div>
  );
}
