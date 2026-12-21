import { db } from "@/lib/db";
import { mergeSiteImages, type SiteImagesConfig } from "./site-images-config";

export {
  DEFAULT_SITE_IMAGES,
  SITE_IMAGE_FIELDS,
  mergeSiteImages,
  type SiteImagesConfig,
} from "./site-images-config";

export async function getSiteImages(): Promise<SiteImagesConfig> {
  const row = await db.siteSetting.findUnique({
    where: { key: "site_images" },
  });
  return mergeSiteImages(
    (row?.value as Record<string, unknown> | undefined) ?? null
  );
}
