import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";

export interface MediaUploadInput {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  resourceType: "image" | "video";
  folder?: string;
}

export interface MediaUploadResult {
  provider: "cloudinary" | "local";
  publicId: string;
  url: string;
  width?: number;
  height?: number;
}

export interface MediaTransformOptions {
  width?: number;
  height?: number;
  focalX?: number;
  focalY?: number;
  resourceType?: "image" | "video";
}

export interface SignedUploadParams {
  provider: "cloudinary" | "local";
  uploadUrl: string;
  fields: Record<string, string | number>;
}

export interface StorageProvider {
  readonly name: "cloudinary" | "local";
  upload(input: MediaUploadInput): Promise<MediaUploadResult>;
  delete(publicId: string, resourceType: "image" | "video"): Promise<void>;
  getUrl(publicId: string, options?: MediaTransformOptions): string;
  signedUploadParams(options?: {
    folder?: string;
    resourceType?: "image" | "video";
  }): Promise<SignedUploadParams>;
}

export class LocalDiskProvider implements StorageProvider {
  readonly name = "local" as const;
  private readonly baseDir: string;

  constructor(baseDir: string = path.join(process.cwd(), "public", "uploads")) {
    this.baseDir = baseDir;
  }

  async upload(input: MediaUploadInput): Promise<MediaUploadResult> {
    await fs.mkdir(this.baseDir, { recursive: true });
    const safeName = path.basename(input.filename);
    const targetPath = path.join(this.baseDir, safeName);
    await fs.writeFile(targetPath, input.buffer);

    return {
      provider: "local",
      publicId: safeName,
      url: `/uploads/${safeName}`,
    };
  }

  async delete(publicId: string): Promise<void> {
    const safeName = path.basename(publicId);
    const targetPath = path.join(this.baseDir, safeName);
    await fs.rm(targetPath, { force: true });
  }

  getUrl(publicId: string): string {
    if (publicId.startsWith("/") || publicId.startsWith("http")) {
      return publicId;
    }
    return `/uploads/${path.basename(publicId)}`;
  }

  async signedUploadParams(): Promise<SignedUploadParams> {
    return {
      provider: "local",
      uploadUrl: "/api/admin/media/upload",
      fields: {},
    };
  }
}

export class CloudinaryProvider implements StorageProvider {
  readonly name = "cloudinary" as const;
  private configured = false;

  private ensureConfigured() {
    if (this.configured) return;
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    this.configured = true;
  }

  async upload(input: MediaUploadInput): Promise<MediaUploadResult> {
    this.ensureConfigured();
    const folder = input.folder || "sephelia";

    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: input.resourceType,
          public_id: path.parse(input.filename).name,
          overwrite: false,
        },
        (error, result) => {
          if (error || !result) {
            reject(error ?? new Error("Cloudinary upload failed"));
            return;
          }
          resolve({
            provider: "cloudinary",
            publicId: result.public_id,
            url: result.secure_url,
            width: result.width,
            height: result.height,
          });
        }
      );
      stream.end(input.buffer);
    });
  }

  async delete(
    publicId: string,
    resourceType: "image" | "video"
  ): Promise<void> {
    this.ensureConfigured();
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
  }

  getUrl(publicId: string, options: MediaTransformOptions = {}): string {
    this.ensureConfigured();
    const isFocal =
      options.focalX !== undefined && options.focalY !== undefined;

    return cloudinary.url(publicId, {
      resource_type: options.resourceType ?? "image",
      fetch_format: "auto",
      quality: "auto",
      ...(options.width ? { width: options.width } : {}),
      ...(options.height ? { height: options.height } : {}),
      ...(isFocal
        ? {
            crop: "fill",
            gravity: "xy_center",
            x: Math.round((options.focalX ?? 0.5) * 100),
            y: Math.round((options.focalY ?? 0.5) * 100),
          }
        : {}),
      secure: true,
    });
  }

  async signedUploadParams(options?: {
    folder?: string;
    resourceType?: "image" | "video";
  }): Promise<SignedUploadParams> {
    this.ensureConfigured();
    const timestamp = Math.round(Date.now() / 1000);
    const folder = options?.folder || "sephelia";
    const publicId = crypto.randomUUID();
    const paramsToSign = {
      folder,
      public_id: publicId,
      timestamp,
    };

    const apiSecret = process.env.CLOUDINARY_API_SECRET || "";
    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      apiSecret
    );

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME || "";
    const resourceType = options?.resourceType ?? "image";

    return {
      provider: "cloudinary",
      uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
      fields: {
        api_key: process.env.CLOUDINARY_API_KEY || "",
        timestamp,
        signature,
        folder,
        public_id: publicId,
      },
    };
  }
}

export function getStorageProvider(): StorageProvider {
  const mode = process.env.MEDIA_STORAGE_PROVIDER;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const isCloudinaryConfigured =
    Boolean(cloudName) && !cloudName?.startsWith("dev-placeholder");

  if (mode === "cloudinary" || (!mode && isCloudinaryConfigured)) {
    return new CloudinaryProvider();
  }

  return new LocalDiskProvider();
}
