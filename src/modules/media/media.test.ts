// @vitest-environment node
import sharp from "sharp";
import { describe, expect, it, vi } from "vitest";
import {
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  sniffMediaBuffer,
  validateAndPrepareUpload,
} from "./validation";
import { canExposePortfolioMedia, findMediaUsage } from "./usage";

vi.mock("@/lib/db", () => ({
  db: {},
}));

describe("Media upload security & validation", () => {
  it("rejects SVG files and spoofed extensions", async () => {
    const svgBuffer = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg"></svg>'
    );
    expect(sniffMediaBuffer(svgBuffer)).toBeNull();

    await expect(
      validateAndPrepareUpload({
        originalName: "logo.svg",
        declaredMime: "image/svg+xml",
        buffer: svgBuffer,
      })
    ).rejects.toThrow(/Unsupported file extension/);

    await expect(
      validateAndPrepareUpload({
        originalName: "spoofed.jpg",
        declaredMime: "image/jpeg",
        buffer: svgBuffer,
      })
    ).rejects.toThrow(/Invalid or unsupported file signature/);
  });

  it("rejects invalid MIME / unknown binary signatures", async () => {
    const randomBytes = Buffer.from("MZ\x90\x00\x03\x00\x00\x00executable");
    await expect(
      validateAndPrepareUpload({
        originalName: "fake.png",
        declaredMime: "image/png",
        buffer: randomBytes,
      })
    ).rejects.toThrow(/Invalid or unsupported file signature/);
  });

  it("rejects oversize images (> 10 MB) and oversize videos (> 200 MB)", async () => {
    const oversizedJpeg = Buffer.alloc(MAX_IMAGE_BYTES + 1024);
    oversizedJpeg[0] = 0xff;
    oversizedJpeg[1] = 0xd8;
    oversizedJpeg[2] = 0xff;

    await expect(
      validateAndPrepareUpload({
        originalName: "huge.jpg",
        declaredMime: "image/jpeg",
        buffer: oversizedJpeg,
      })
    ).rejects.toThrow(/10 MB/);

    const oversizedMp4 = Buffer.alloc(MAX_VIDEO_BYTES + 1024);
    oversizedMp4.write("ftypisom", 4, "ascii");

    await expect(
      validateAndPrepareUpload({
        originalName: "huge.mp4",
        declaredMime: "video/mp4",
        buffer: oversizedMp4,
      })
    ).rejects.toThrow(/200 MB/);
  });

  it("strips EXIF GPS metadata from uploaded images", async () => {
    const withExif = await sharp({
      create: {
        width: 32,
        height: 32,
        channels: 3,
        background: { r: 165, g: 46, b: 59 },
      },
    })
      .jpeg()
      .withExif({
        IFD0: { Copyright: "Test Camera" },
        IFD3: { GPSLatitudeRef: "N" },
      })
      .toBuffer();

    const beforeMeta = await sharp(withExif).metadata();
    expect(beforeMeta.exif).toBeDefined();

    const prepared = await validateAndPrepareUpload({
      originalName: "photo.jpg",
      declaredMime: "image/jpeg",
      buffer: withExif,
    });

    const afterMeta = await sharp(prepared.buffer).metadata();
    expect(afterMeta.exif).toBeUndefined();
    expect(prepared.width).toBe(32);
    expect(prepared.height).toBe(32);
    expect(prepared.randomFilename).toMatch(/\.jpg$/);
  });
});

describe("Media in-use deletion guard & portfolio permission", () => {
  it("blocks deletion when asset is referenced in portfolio or services", async () => {
    const mockDb = {
      projectMedia: {
        findMany: vi
          .fn()
          .mockResolvedValue([
            { project: { id: "proj-1", slug: "addis-teklil" } },
          ]),
      },
      service: {
        findMany: vi.fn().mockResolvedValue([{ id: "svc-1", slug: "teklil" }]),
      },
      blogPost: { findMany: vi.fn().mockResolvedValue([]) },
      pageTranslation: { findMany: vi.fn().mockResolvedValue([]) },
      invitationTemplate: { findMany: vi.fn().mockResolvedValue([]) },
      serviceCategory: { findMany: vi.fn().mockResolvedValue([]) },
      teamMember: { findMany: vi.fn().mockResolvedValue([]) },
      $queryRaw: vi
        .fn()
        .mockResolvedValue([
          { kind: "SiteSetting", id: "s-1", label: "Site setting: images" },
        ]),
    };

    const usage = await findMediaUsage(
      "media-1",
      "/uploads/photo.jpg",
      mockDb as never
    );

    expect(usage.inUse).toBe(true);
    expect(usage.usedIn).toHaveLength(3);
    expect(usage.usedIn[0]?.label).toBe("Portfolio: addis-teklil");
  });

  it("forbids exposing portfolio media without clientPermissionGranted", () => {
    expect(
      canExposePortfolioMedia({
        status: "PUBLISHED",
        clientPermissionGranted: false,
      })
    ).toBe(false);

    expect(
      canExposePortfolioMedia({
        status: "PUBLISHED",
        clientPermissionGranted: true,
      })
    ).toBe(true);
  });
});
