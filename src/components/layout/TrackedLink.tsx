"use client";

import * as React from "react";
import { trackEvent, type AnalyticsEventName } from "@/lib/analytics";
import { Link } from "@/modules/i18n/navigation";

interface TrackingProps {
  event: AnalyticsEventName;
  /** Where on the website the link is, for example "footer". */
  placement: string;
}

/** Internal link that reports a click once the visitor has allowed analytics. */
export function TrackedLink({
  event,
  placement,
  ...props
}: TrackingProps & React.ComponentProps<typeof Link>) {
  return <Link {...props} onClick={() => trackEvent(event, { placement })} />;
}

/** External link (WhatsApp, phone …) that reports a click. */
export function TrackedAnchor({
  event,
  placement,
  children,
  ...props
}: TrackingProps & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a {...props} onClick={() => trackEvent(event, { placement })}>
      {children}
    </a>
  );
}
