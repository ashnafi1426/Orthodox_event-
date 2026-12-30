import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db";
import { mergeSiteImages, type SiteImagesConfig } from "./site-images-config";

export {
  DEFAULT_SITE_IMAGES,
  SITE_IMAGE_FIELDS,
  mergeSiteImages,
  type SiteImagesConfig,
} from "./site-images-config";

const fetchCachedSiteImagesRow = unstable_cache(
  async () => db.siteSetting.findUnique({ where: { key: "site_images" } }),
  ["public-site-images"],
  { revalidate: 300, tags: [CACHE_TAGS.settings] }
);

export async function getSiteImages(): Promise<SiteImagesConfig> {
  let row = null;
  try {
    row = await fetchCachedSiteImagesRow();
  } catch {
    row = await db.siteSetting
      .findUnique({ where: { key: "site_images" } })
      .catch(() => null);
  }
  return mergeSiteImages(
    (row?.value as Record<string, unknown> | undefined) ?? null
  );
}
