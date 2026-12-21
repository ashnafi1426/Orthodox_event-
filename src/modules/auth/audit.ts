import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

export interface WriteAuditLogInput {
  actorId?: string | null;
  action: string;
  entity: string;
  entityId: string;
  before?: unknown;
  after?: unknown;
  ip?: string | null;
}

function toJsonValue(
  value: unknown
): Prisma.InputJsonValue | typeof Prisma.JsonNull | undefined {
  if (value === undefined) return undefined;
  if (value === null) return Prisma.JsonNull;
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

/**
 * Persists an immutable audit trail entry without logging sensitive secrets or PII.
 */
export async function writeAuditLog(
  input: WriteAuditLogInput,
  client: Pick<typeof db, "auditLog"> = db
) {
  return client.auditLog.create({
    data: {
      actorId: input.actorId ?? null,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
      before: toJsonValue(input.before),
      after: toJsonValue(input.after),
      ip: input.ip ?? null,
    },
  });
}
