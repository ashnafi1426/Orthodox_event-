import { NextResponse, type NextRequest } from "next/server";
import { verifySameOrigin } from "@/lib/csrf";
import { requireApiPermission } from "@/modules/auth/guard";
import { getStorageProvider } from "@/modules/media/storage";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden (CSRF)" }, { status: 403 });
  }
  const perm = await requireApiPermission("gallery", "CREATE");
  if (!perm.ok) {
    return perm.response;
  }

  const body = (await request.json().catch(() => ({}))) as {
    resourceType?: "image" | "video";
    folder?: string;
  };

  const storage = getStorageProvider();
  const params = await storage.signedUploadParams({
    resourceType: body.resourceType === "video" ? "video" : "image",
    folder: body.folder || "sephelia/gallery",
  });

  return NextResponse.json(params);
}
