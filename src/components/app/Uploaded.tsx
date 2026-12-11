import { Figure } from "@/components/Figure";
import { ASSETS, type AssetKey } from "@/lib/brand";
import type { ImageOverride } from "@/lib/content";
import { sized, sizedSet } from "@/lib/img";

/* ============================================================================
   An episode picture: the admin's upload when there is one, resized by
   storage to the width it is drawn at, otherwise the bundled asset through
   Figure exactly as before. Uploaded thumbnails arrive as 2 to 3 MB PNGs;
   at 480px wide the same file is about 50 KB.

   `widths` are file widths for the srcset, `sizes` the CSS width it is drawn
   at. The bundled asset's ratio holds the box so nothing shifts on load.
   ========================================================================== */

export function EpisodePicture({
  asset,
  photo,
  sizes,
  widths,
  rounded,
  eager = false,
}: {
  eager?: boolean;
  widths: number[];
  sizes: string;
  photo?: ImageOverride | null;
  asset: AssetKey;
  rounded: string;
}) {
  if (!photo) return <Figure asset={asset} rounded={rounded} sizes={sizes} priority={eager} />;
  const a = ASSETS[asset];
  return (
    <img
      src={sized(photo.url, widths[Math.min(1, widths.length - 1)])}
      srcSet={sizedSet(photo.url, widths)}
      sizes={sizes}
      alt={photo.alt}
      width={a.width}
      height={a.height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      style={{ aspectRatio: `${a.width} / ${a.height}` }}
      className={`h-auto w-full object-cover ${rounded}`}
    />
  );
}
