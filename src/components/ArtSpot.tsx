import { type LineArtName, LineArt, LINE_ART } from "@/components/LineArt";
import { useImageBlock, useHidden } from "@/lib/content";
import { sized, sizedSet } from "@/lib/img";

/* ============================================================================
   A picture spot: one of the show's drawings until the editor uploads a
   picture for it in the admin, then that picture in the same box. Register it
   in the page's cms.ts with spot(page, section, key, label, art) and place it
   where the accent drawing was:

     <ArtSpot page="home" k="spot.thesis" art="robin" className="w-40" reveal />

   `className` sizes and places the box exactly as it did the LineArt; the box
   keeps the drawing's shape (or `ratio`) so swapping in a photo moves nothing.
   Hidden in the admin: renders nothing.
   ========================================================================== */

export function ArtSpot({
  page,
  k,
  art,
  className = "",
  tone,
  opacity,
  drift,
  reveal = false,
  flip = false,
  ratio,
  sizes = "(min-width: 1024px) 420px, 60vw",
}: {
  page: string;
  /** The block key registered with spot(). */
  k: string;
  art: LineArtName;
  className?: string;
  tone?: string;
  opacity?: number;
  drift?: "slow" | "fast" | "up";
  reveal?: boolean;
  flip?: boolean;
  /** Width / height of the box. Defaults to the drawing's own shape. */
  ratio?: number;
  /** The box's display width, for the browser to pick a file size. */
  sizes?: string;
}) {
  const pic = useImageBlock(page, k);
  const hidden = useHidden(page, k);
  if (hidden) return null;
  const aspectRatio = ratio ?? LINE_ART[art];

  if (pic) {
    return (
      <span data-cms-block={k} className={`inline-block overflow-hidden rounded-[var(--radius-md)] ${reveal ? "scroll-rise" : ""} ${className}`} style={{ aspectRatio }}>
        <img
          src={sized(pic.url, 640)}
          srcSet={sizedSet(pic.url, [320, 640, 960, 1280])}
          sizes={sizes}
          alt={pic.alt}
          loading="lazy"
          decoding="async"
          className="block h-full w-full object-cover"
        />
      </span>
    );
  }
  return (
    <span data-cms-block={k} className={`inline-block ${className}`} style={{ aspectRatio }}>
      <LineArt name={art} className="block h-full w-full" tone={tone} opacity={opacity} drift={drift} reveal={reveal} flip={flip} />
    </span>
  );
}
