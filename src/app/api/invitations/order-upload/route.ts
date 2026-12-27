import { NextResponse, type NextRequest } from "next/server";
import { verifySameOrigin } from "@/lib/csrf";
import { checkInquiryRateLimit, hashClientIp } from "@/modules/inquiries/spam";
import { getStorageProvider } from "@/modules/media/storage";
import { validateAndPrepareUpload } from "@/modules/media/validation";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden (CSRF)" }, { status: 403 });
  }
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  const ipHash = hashClientIp(ip);

  if (!(await checkInquiryRateLimit(`inv-upload:${ipHash}`)).allowed) {
    return NextResponse.json(
      { error: "Too many uploads. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  try {
    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const prepared = await validateAndPrepareUpload({
      originalName: file.name,
      declaredMime: file.type,
      buffer: rawBuffer,
    });

    if (prepared.kind !== "image") {
      return NextResponse.json(
        { error: "Only JPG, PNG, WebP, or AVIF images are allowed." },
        { status: 400 }
      );
    }

    const storage = getStorageProvider();
    const uploaded = await storage.upload({
      buffer: prepared.buffer,
      filename: prepared.randomFilename,
      mimeType: prepared.mimeType,
      resourceType: "image",
      folder: "invitation-orders",
    });

    return NextResponse.json({
      file: {
        url: uploaded.url,
        publicId: uploaded.publicId,
        fileName: file.name.slice(0, 120),
        mimeType: prepared.mimeType,
        size: prepared.buffer.length,
      },
    });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Invalid or unsupported image.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
