"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { writeAuditLog } from "@/modules/auth/audit";
import { hasDbPermission, requirePermission } from "@/modules/auth/guard";
import { updateMediaMetadataSchema } from "./schema";
import { getStorageProvider } from "./storage";
import { findMediaUsage, type MediaUsageLocation } from "./usage";

export interface MediaActionResult {
  ok: boolean;
  message: string;
  usedIn?: MediaUsageLocation[];
}

export async function updateMediaMetadataAction(input: {
  id: string;
  altText: { en?: string; am?: string; om?: string };
  caption?: string | null;
  folder?: string;
  tags?: string[];
  focalX: number;
  focalY: number;
  clientApproved?: boolean;
}): Promise<MediaActionResult> {
  const actor = await requirePermission("gallery", "UPDATE");

  const parsed = updateMediaMetadataSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid media metadata.",
    };
  }

  const existing = await db.mediaAsset.findUnique({
    where: { id: parsed.data.id },
  });
  if (!existing || existing.deletedAt) {
    return { ok: false, message: "Media asset not found." };
  }

  if (
    typeof parsed.data.clientApproved === "boolean" &&
    parsed.data.clientApproved !== existing.clientApproved
  ) {
    const canApprove = await hasDbPermission(
      actor,
      "gallery",
      "APPROVE_CLIENT"
    );
    if (!canApprove) {
      return {
        ok: false,
        message:
          "Only Portfolio Managers or Super Admins can change client approval.",
      };
    }
  }

  await db.mediaAsset.update({
    where: { id: existing.id },
    data: {
      altText: parsed.data.altText,
      caption: parsed.data.caption ?? null,
      ...(parsed.data.folder ? { folder: parsed.data.folder } : {}),
      ...(parsed.data.tags ? { tags: parsed.data.tags } : {}),
      focalX: parsed.data.focalX,
      focalY: parsed.data.focalY,
      ...(typeof parsed.data.clientApproved === "boolean"
        ? { clientApproved: parsed.data.clientApproved }
        : {}),
    },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "MEDIA_UPDATED",
    entity: "MediaAsset",
    entityId: existing.id,
    before: { clientApproved: existing.clientApproved },
    after: {
      clientApproved:
        typeof parsed.data.clientApproved === "boolean"
          ? parsed.data.clientApproved
          : existing.clientApproved,
    },
  });

  revalidatePath("/admin/gallery");
  return { ok: true, message: "Media metadata updated." };
}

export async function deleteMediaAssetAction(
  id: string
): Promise<MediaActionResult> {
  const actor = await requirePermission("gallery", "DELETE");

  const existing = await db.mediaAsset.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return { ok: false, message: "Media asset not found." };
  }

  const usage = await findMediaUsage(existing.id, existing.url);
  if (usage.inUse) {
    return {
      ok: false,
      message:
        "This asset is currently in use and cannot be deleted until unlinked.",
      usedIn: usage.usedIn,
    };
  }

  await db.mediaAsset.update({
    where: { id: existing.id },
    data: { deletedAt: new Date() },
  });

  const storage = getStorageProvider();
  await storage.delete(
    existing.publicId,
    existing.type === "VIDEO" ? "video" : "image"
  );

  await writeAuditLog({
    actorId: actor.id,
    action: "MEDIA_DELETED",
    entity: "MediaAsset",
    entityId: existing.id,
    before: { publicId: existing.publicId },
  });

  revalidatePath("/admin/gallery");
  return { ok: true, message: "Media asset deleted." };
}
