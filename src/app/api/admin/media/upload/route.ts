import { NextResponse, type NextRequest } from "next/server";
import { verifySameOrigin } from "@/lib/csrf";
import { db } from "@/lib/db";
import { writeAuditLog } from "@/modules/auth/audit";
import { hasDbPermission, requireApiPermission } from "@/modules/auth/guard";
import { findMediaUsage } from "@/modules/media/usage";
import { getStorageProvider } from "@/modules/media/storage";
import { validateAndPrepareUpload } from "@/modules/media/validation";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden (CSRF)" }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const replaceId = formData.get("replaceId");
  const requestedFolder =
    typeof formData.get("folder") === "string" &&
    (formData.get("folder") as string).trim()
      ? (formData.get("folder") as string).trim()
      : "sephelia/gallery";
  const rawTags =
    typeof formData.get("tags") === "string"
      ? (formData.get("tags") as string)
      : "";
  const parsedTags = rawTags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const requestedClientApproved = formData.get("clientApproved") === "true";

  let perm = await requireApiPermission(
    "gallery",
    replaceId ? "UPDATE" : "CREATE"
  );
  if (
    !perm.ok &&
    perm.response.status === 403 &&
    !replaceId &&
    requestedFolder === "sephelia/invitations"
  ) {
    for (const [mod, act] of [
      ["invitation_templates", "CREATE"],
      ["invitation_templates", "UPDATE"],
      ["invitations", "CREATE"],
      ["invitations", "UPDATE"],
    ] as const) {
      const alt = await requireApiPermission(mod, act);
      if (alt.ok) {
        perm = alt;
        break;
      }
    }
  }
  if (!perm.ok) {
    return perm.response;
  }
  const user = perm.user;

  if (requestedClientApproved) {
    const canApprove = await hasDbPermission(user, "gallery", "APPROVE_CLIENT");
    if (!canApprove) {
      return NextResponse.json(
        { error: "Forbidden: gallery:approve_client permission required" },
        { status: 403 }
      );
    }
  }

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File is required" }, { status: 400 });
  }

  if (typeof replaceId === "string" && replaceId.length > 0) {
    const asset = await db.mediaAsset.findUnique({ where: { id: replaceId } });
    if (!asset || asset.deletedAt) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }
    // Other places store the file's address, so a new file would break them.
    const { usedIn } = await findMediaUsage(asset.id, asset.url);
    const fixed = usedIn.filter((u) => !u.label.startsWith("Portfolio: "));
    if (fixed.length > 0) {
      return NextResponse.json(
        {
          error: `This file is used in: ${fixed.map((u) => u.label).join(", ")}. Upload the new file separately and choose it there.`,
        },
        { status: 409 }
      );
    }
  }

  try {
    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const prepared = await validateAndPrepareUpload({
      originalName: file.name,
      declaredMime: file.type,
      buffer: rawBuffer,
    });

    const storage = getStorageProvider();
    const uploaded = await storage.upload({
      buffer: prepared.buffer,
      filename: prepared.randomFilename,
      mimeType: prepared.mimeType,
      resourceType: prepared.kind,
      folder: requestedFolder,
    });

    if (typeof replaceId === "string" && replaceId.length > 0) {
      const existing = await db.mediaAsset.findUnique({
        where: { id: replaceId },
      });
      if (!existing || existing.deletedAt) {
        await storage.delete(uploaded.publicId, prepared.kind);
        return NextResponse.json({ error: "Asset not found" }, { status: 404 });
      }

      const updated = await db.mediaAsset.update({
        where: { id: existing.id },
        data: {
          type: prepared.kind === "video" ? "VIDEO" : "IMAGE",
          provider: uploaded.provider,
          publicId: uploaded.publicId,
          url: uploaded.url,
          width: prepared.width ?? uploaded.width ?? null,
          height: prepared.height ?? uploaded.height ?? null,
          mimeType: prepared.mimeType,
          size: prepared.buffer.length,
          // Permission was given for the old file, not for this one.
          clientApproved: false,
        },
      });

      await storage.delete(
        existing.publicId,
        existing.type === "VIDEO" ? "video" : "image"
      );

      await writeAuditLog({
        actorId: user.id,
        action: "MEDIA_REPLACED",
        entity: "MediaAsset",
        entityId: updated.id,
        before: { publicId: existing.publicId },
        after: { publicId: updated.publicId },
      });

      return NextResponse.json({ asset: updated }, { status: 200 });
    }

    const created = await db.mediaAsset.create({
      data: {
        type: prepared.kind === "video" ? "VIDEO" : "IMAGE",
        provider: uploaded.provider,
        publicId: uploaded.publicId,
        url: uploaded.url,
        width: prepared.width ?? uploaded.width ?? null,
        height: prepared.height ?? uploaded.height ?? null,
        altText: {
          en:
            typeof formData.get("altEn") === "string"
              ? (formData.get("altEn") as string)
              : "",
          am:
            typeof formData.get("altAm") === "string"
              ? (formData.get("altAm") as string)
              : "",
          om:
            typeof formData.get("altOm") === "string"
              ? (formData.get("altOm") as string)
              : "",
        },
        caption:
          typeof formData.get("caption") === "string" &&
          (formData.get("caption") as string).trim()
            ? (formData.get("caption") as string).trim()
            : null,
        folder: requestedFolder,
        tags: parsedTags,
        clientApproved: requestedClientApproved,
        mimeType: prepared.mimeType,
        size: prepared.buffer.length,
        uploadedById: user.id,
      },
    });

    await writeAuditLog({
      actorId: user.id,
      action: "MEDIA_UPLOADED",
      entity: "MediaAsset",
      entityId: created.id,
      after: {
        type: created.type,
        mimeType: created.mimeType,
        size: created.size,
      },
    });

    return NextResponse.json({ asset: created }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to process upload.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
