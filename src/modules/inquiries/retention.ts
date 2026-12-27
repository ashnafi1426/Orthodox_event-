import { db } from "@/lib/db";

const DEFAULT_RETENTION_DAYS = 365;

export async function getInquiryRetentionDays(): Promise<number> {
  const setting = await db.siteSetting.findUnique({
    where: { key: "inquiry_retention" },
  });
  const days = (setting?.value as { retentionDays?: unknown } | undefined)
    ?.retentionDays;
  return typeof days === "number" && days >= 30 ? days : DEFAULT_RETENTION_DAYS;
}

/** Finished inquiries nobody has changed during the retention period. */
export function buildExpiredInquiryWhere(retentionDays: number) {
  return {
    deletedAt: null,
    status: { in: ["COMPLETED" as const, "CANCELLED" as const] },
    updatedAt: {
      lt: new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000),
    },
  };
}
