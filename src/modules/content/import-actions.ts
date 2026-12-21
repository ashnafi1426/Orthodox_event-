"use server";

import { revalidatePath } from "next/cache";
import { writeAuditLog } from "@/modules/auth/audit";
import { requireAdminAction } from "@/modules/auth/guard";
import {
  importContentBatch,
  parseCsvToObjects,
  type BulkImportResult,
  type ImportEntityType,
} from "./bulk-import";

export async function runBulkImportAction(input: {
  entityType: ImportEntityType;
  format: "json" | "csv";
  payload: string;
  dryRun: boolean;
}): Promise<{ ok: boolean; result?: BulkImportResult; message?: string }> {
  const actor = await requireAdminAction("create", "pages");

  let items: unknown[] = [];
  try {
    if (input.format === "json") {
      const parsed = JSON.parse(input.payload);
      if (!Array.isArray(parsed)) {
        return {
          ok: false,
          message: "JSON payload must be an array of items.",
        };
      }
      items = parsed;
    } else {
      items = parseCsvToObjects(input.payload);
    }
  } catch {
    return { ok: false, message: "Could not parse input payload." };
  }

  const result = await importContentBatch({
    entityType: input.entityType,
    items,
    dryRun: input.dryRun,
  });

  if (!input.dryRun && result.importedCount > 0) {
    await writeAuditLog({
      actorId: actor.id,
      action: "BULK_CONTENT_IMPORTED",
      entity: input.entityType,
      entityId: "bulk",
      after: {
        importedCount: result.importedCount,
        errorCount: result.errors.length,
      },
    });
    revalidatePath("/admin/services");
    revalidatePath("/admin/blog");
    revalidatePath("/admin/portfolio");
  }

  return { ok: true, result };
}
