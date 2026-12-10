import type { CSSProperties } from "react";

/* ============================================================================
   The show's own line drawings, cut from Victoria Buchkova's colouring books
   (public/art/line/*.webp, transparent PNG line art). Drawn as a CSS mask so
   the line takes any colour (`tone`) and costs one small image each.

     <LineArt name="snail" className="w-48" />                  an accent
     <LineArt name="hedgehog" className="w-72" drift="slow" />   parallax as you scroll
     <LineArt name="robin" reveal />                              draws in as it arrives

   Decorative: hidden from screen readers. Motion is scroll-driven CSS only
   (no script runs while scrolling) and is switched off under
   prefers-reduced-motion and in browsers without scroll timelines.
   ========================================================================== */

/** Width / height of each drawing, so the box keeps its shape before it loads. */
export const LINE_ART = {
  bee: 900 / 629,
  "bird-branch": 900 / 617,
  "bird-flying": 900 / 577,
  bluebird: 900 / 619,
  caterpillar: 900 / 618,
  daisies: 900 / 662,
  flower: 869 / 820,
  flowers: 900 / 618,
  "frog-leap": 900 / 656,
  fuchsia: 900 / 640,
  hedgehog: 900 / 617,
  hen: 900 / 617,
  ladybird: 900 / 599,
  moth: 900 / 642,
  mouse: 900 / 617,
  newt: 900 / 617,
  "pug-flower": 900 / 650,
  "pugs-calm": 900 / 625,
  "pugs-feather": 900 / 617,
  rainbow: 900 / 617,
  raspberry: 900 / 734,
  robin: 900 / 627,
  snail: 900 / 651,
  squirrel: 900 / 617,
} as const;

export type LineArtName = keyof typeof LINE_ART;

export function LineArt({
  name,
  className = "",
  tone = "currentColor",
  opacity,
  drift,
  reveal = false,
  flip = false,
  style,
}: {
  name: LineArtName;
  className?: string;
  /** Line colour. Defaults to the surrounding text colour. */
  tone?: string;
  opacity?: number;
  /** Parallax: moves against the scroll while the drawing crosses the screen. */
  drift?: "slow" | "fast" | "up";
  /** Draws in from the left the first time it scrolls into view. */
  reveal?: boolean;
  flip?: boolean;
  style?: CSSProperties;
}) {
  const url = `url(/art/line/${name}.webp)`;
  return (
    <span
      aria-hidden="true"
      className={`line-art${drift ? ` drift drift--${drift}` : ""}${reveal ? " draw-in" : ""} ${className}`}
      style={{
        aspectRatio: LINE_ART[name],
        backgroundColor: tone,
        WebkitMaskImage: url,
        maskImage: url,
        opacity,
        ...(flip ? { scale: "-1 1" } : null),
        ...style,
      }}
    />
  );
}

/**
 * Drawings scattered behind a section, moving at their own speed as the page
 * scrolls. Place inside a `relative` section; it sits behind the content and
 * never takes clicks. Positions are percentages of the section.
 */
export function ArtBackdrop({
  items,
  tone = "var(--color-muted)",
  opacity = 0.14,
  className = "",
}: {
  className?: string;
  tone?: string;
  opacity?: number;
  items: { width: string; rotate?: number; flip?: boolean; drift?: "slow" | "fast" | "up"; right?: string; left?: string; name: LineArtName; top: string }[];
}) {
  return (
    <div aria-hidden="true" className={`art-backdrop pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}>
      {items.map((it, i) => (
        <LineArt
          key={i}
          name={it.name}
          tone={tone}
          opacity={opacity}
          drift={it.drift ?? (i % 2 ? "fast" : "slow")}
          flip={it.flip}
          className="absolute block"
          style={{ top: it.top, left: it.left, right: it.right, width: it.width, rotate: it.rotate ? `${it.rotate}deg` : undefined }}
        />
      ))}
    </div>
  );
}
