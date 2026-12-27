import crypto from "node:crypto";
import path from "node:path";
import sharp from "sharp";

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 200 * 1024 * 1024; // 200 MB

/** First "brand" of MP4 files made by common phones, cameras and editors. */
const MP4_BRANDS = new Set([
  "isom",
  "iso2",
  "iso4",
  "iso5",
  "iso6",
  "mp41",
  "mp42",
  "avc1",
  "m4v ",
  "msnv",
  "dash",
]);

export const ALLOWED_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "avif",
  "mp4",
  "webm",
]);

export type DetectedMediaType =
  | { kind: "image"; mimeType: string; ext: string }
  | { kind: "video"; mimeType: string; ext: string };

/**
 * Sniffs actual file magic bytes to verify allowed media types and explicitly rejects SVGs.
 */
export function sniffMediaBuffer(buffer: Buffer): DetectedMediaType | null {
  if (buffer.length < 12) return null;

  // Reject SVG / XML text payloads regardless of extension
  const headText = buffer
    .subarray(0, Math.min(buffer.length, 256))
    .toString("utf8")
    .trimStart()
    .toLowerCase();
  if (
    headText.startsWith("<svg") ||
    (headText.startsWith("<?xml") && headText.includes("<svg"))
  ) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { kind: "image", mimeType: "image/jpeg", ext: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { kind: "image", mimeType: "image/png", ext: "png" };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { kind: "image", mimeType: "image/webp", ext: "webp" };
  }

  // ISO BMFF (AVIF or MP4): ....ftyp<brand>
  if (buffer.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buffer.subarray(8, 12).toString("ascii").toLowerCase();
    if (brand === "avif" || brand === "avis") {
      return { kind: "image", mimeType: "image/avif", ext: "avif" };
    }
    if (MP4_BRANDS.has(brand)) {
      return { kind: "video", mimeType: "video/mp4", ext: "mp4" };
    }
  }

  // WebM (EBML): 1A 45 DF A3
  if (
    buffer[0] === 0x1a &&
    buffer[1] === 0x45 &&
    buffer[2] === 0xdf &&
    buffer[3] === 0xa3
  ) {
    return { kind: "video", mimeType: "video/webm", ext: "webm" };
  }

  return null;
}

export interface ValidatedUpload {
  kind: "image" | "video";
  mimeType: string;
  ext: string;
  randomFilename: string;
  buffer: Buffer;
  width?: number;
  height?: number;
}

/**
 * Strips EXIF/GPS/IPTC/XMP metadata from images using sharp while preserving orientation.
 */
export async function sanitizeImageBuffer(
  buffer: Buffer,
  mimeType: string
): Promise<{ buffer: Buffer; width?: number; height?: number }> {
  const pipeline = sharp(buffer).rotate();

  let outBuffer: Buffer;
  if (mimeType === "image/png") {
    outBuffer = await pipeline.png().toBuffer();
  } else if (mimeType === "image/webp") {
    outBuffer = await pipeline.webp({ quality: 88 }).toBuffer();
  } else if (mimeType === "image/avif") {
    outBuffer = await pipeline.avif({ quality: 80 }).toBuffer();
  } else {
    outBuffer = await pipeline.jpeg({ quality: 88, mozjpeg: true }).toBuffer();
  }

  const meta = await sharp(outBuffer).metadata();
  return {
    buffer: outBuffer,
    width: meta.width,
    height: meta.height,
  };
}

/**
 * Validates extension, declared MIME, magic-byte signature, and file size,
 * and strips EXIF metadata from images.
 */
export async function validateAndPrepareUpload(input: {
  originalName: string;
  declaredMime?: string;
  buffer: Buffer;
}): Promise<ValidatedUpload> {
  const ext = path.extname(input.originalName).replace(/^\./, "").toLowerCase();

  if (!ext || !ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error(
      "Unsupported file extension. Use JPG, PNG, WebP, AVIF, MP4 or WebM."
    );
  }

  if (input.declaredMime?.toLowerCase().includes("svg")) {
    throw new Error("SVG uploads are not permitted.");
  }

  const sniffed = sniffMediaBuffer(input.buffer);
  if (!sniffed) {
    throw new Error("Invalid or unsupported file signature.");
  }

  if (sniffed.kind === "image" && input.buffer.length > MAX_IMAGE_BYTES) {
    throw new Error("Image exceeds maximum size of 10 MB.");
  }

  if (sniffed.kind === "video" && input.buffer.length > MAX_VIDEO_BYTES) {
    throw new Error("Video exceeds maximum size of 200 MB.");
  }

  let finalBuffer = input.buffer;
  let width: number | undefined;
  let height: number | undefined;

  if (sniffed.kind === "image") {
    const sanitized = await sanitizeImageBuffer(input.buffer, sniffed.mimeType);
    finalBuffer = sanitized.buffer;
    width = sanitized.width;
    height = sanitized.height;
  }

  return {
    kind: sniffed.kind,
    mimeType: sniffed.mimeType,
    ext: sniffed.ext,
    randomFilename: `${crypto.randomUUID()}.${sniffed.ext}`,
    buffer: finalBuffer,
    width,
    height,
  };
}
