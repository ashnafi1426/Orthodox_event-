import { Film } from "lucide-react";
import { SephImage } from "@/components/ui/SephImage";

/** Small preview that also works for videos (next/image cannot show them). */
export function MediaThumb({
  url,
  type = "IMAGE",
  alt,
  sizes,
}: {
  url: string;
  type?: "IMAGE" | "VIDEO";
  alt: string;
  sizes?: string;
}) {
  if (type === "IMAGE") {
    return <SephImage src={url} alt={alt} fill sizes={sizes} />;
  }
  return (
    <span className="bg-dark-espresso text-warm-ivory absolute inset-0 block">
      <video
        src={`${url}#t=0.1`}
        preload="metadata"
        muted
        playsInline
        tabIndex={-1}
        aria-label={alt}
        className="h-full w-full object-cover"
      />
      <span className="bg-dark-espresso/70 absolute bottom-1 left-1 inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[10px] font-semibold">
        <Film className="h-3 w-3" aria-hidden="true" />
        Video
      </span>
    </span>
  );
}
