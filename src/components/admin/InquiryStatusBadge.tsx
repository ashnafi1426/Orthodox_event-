"use client";

import * as React from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  CircleDot,
  FileText,
  PhoneCall,
  X,
} from "lucide-react";
import type { InquiryStatus } from "@/generated/prisma/client";
import { cn } from "@/lib/cn";
import { useAdminI18n } from "./AdminI18nContext";

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  CONSULTATION_SCHEDULED: "Consultation Scheduled",
  PROPOSAL_SENT: "Proposal Sent",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const STATUS_STYLE: Record<
  InquiryStatus,
  {
    classes: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  NEW: {
    classes: "bg-wine text-ivory border-wine",
    icon: CircleDot,
  },
  CONTACTED: {
    classes: "bg-ivory text-wine border-wine",
    icon: PhoneCall,
  },
  CONSULTATION_SCHEDULED: {
    classes: "bg-gold text-espresso border-gold",
    icon: Calendar,
  },
  PROPOSAL_SENT: {
    classes: "bg-ivory text-espresso border-orange",
    icon: FileText,
  },
  CONFIRMED: {
    classes: "bg-espresso text-ivory border-espresso",
    icon: CheckCircle2,
  },
  COMPLETED: {
    classes: "bg-ivory text-espresso border-espresso",
    icon: Check,
  },
  CANCELLED: {
    classes: "bg-espresso/10 text-espresso/70 border-espresso/25",
    icon: X,
  },
};

export function InquiryStatusBadge({
  status,
  className,
}: {
  status: InquiryStatus;
  className?: string;
}) {
  const { t } = useAdminI18n();
  const cfg = STATUS_STYLE[status] ?? STATUS_STYLE.NEW;
  const Icon = cfg.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap",
        cfg.classes,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{t(`status.${status}`, INQUIRY_STATUS_LABELS[status] ?? status)}</span>
    </span>
  );
}
