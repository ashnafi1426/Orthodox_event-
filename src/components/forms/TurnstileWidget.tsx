"use client";

import * as React from "react";
import Script from "next/script";

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
        }
      ) => string;
    };
  }
}

export interface TurnstileWidgetProps {
  siteKey: string;
  onVerify: (token: string) => void;
}

export function TurnstileWidget({ siteKey, onVerify }: TurnstileWidgetProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const isTestKey = !siteKey || siteKey === "1x00000000000000000000AA";

  React.useEffect(() => {
    if (isTestKey) {
      onVerify("test-turnstile-token");
    }
  }, [isTestKey, onVerify]);

  const renderWidget = React.useCallback(() => {
    if (isTestKey || !containerRef.current || !window.turnstile) return;
    containerRef.current.innerHTML = "";
    window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      callback: (token) => onVerify(token),
      "expired-callback": () => onVerify(""),
    });
  }, [isTestKey, siteKey, onVerify]);

  if (isTestKey) {
    return null;
  }

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        strategy="lazyOnload"
        onLoad={renderWidget}
      />
      <div ref={containerRef} className="min-h-16" />
    </>
  );
}
