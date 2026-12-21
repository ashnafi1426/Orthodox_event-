import type { InvitationOrderStatus } from "@/generated/prisma/client";

export const VALID_ORDER_TRANSITIONS: Record<
  InvitationOrderStatus,
  InvitationOrderStatus[]
> = {
  NEW: ["IN_DESIGN", "CANCELLED"],
  IN_DESIGN: ["PROOF_SENT", "CANCELLED"],
  PROOF_SENT: ["APPROVED", "IN_DESIGN", "CANCELLED"],
  APPROVED: ["DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: ["NEW"],
};

export function isValidOrderTransition(
  fromStatus: InvitationOrderStatus,
  toStatus: InvitationOrderStatus
): boolean {
  if (fromStatus === toStatus) return false;
  return VALID_ORDER_TRANSITIONS[fromStatus]?.includes(toStatus) ?? false;
}

export function getAllowedNextOrderStatuses(
  current: InvitationOrderStatus
): InvitationOrderStatus[] {
  return VALID_ORDER_TRANSITIONS[current] ?? [];
}
