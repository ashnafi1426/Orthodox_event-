export const IMAGE_URL_MESSAGE =
  "Choose the photo from the media library. Photos from other websites cannot be shown.";

/** next/image only accepts local files and the media library host. */
export function isUsableImageUrl(src: string): boolean {
  return (
    /^\/(?![/\\])/.test(src) || src.startsWith("https://res.cloudinary.com/")
  );
}
