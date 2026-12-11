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
  bee: 900 / 648,
  "bird-branch": 900 / 636,
  "bird-flying": 900 / 585,
  bluebird: 900 / 639,
  caterpillar: 900 / 627,
  daisies: 900 / 650,
  flower: 900 / 650,
  flowers: 900 / 637,
  "frog-leap": 900 / 627,
  fuchsia: 900 / 635,
  hedgehog: 900 / 630,
  hen: 900 / 633,
  ladybird: 900 / 606,
  moth: 900 / 634,
  mouse: 900 / 637,
  newt: 900 / 634,
  "pug-flower": 900 / 640,
  "pugs-calm": 900 / 634,
  "pugs-feather": 900 / 636,
  rainbow: 900 / 636,
  raspberry: 900 / 650,
  robin: 900 / 618,
  snail: 900 / 650,
  squirrel: 900 / 636,
} as const;

export type LineArtName = keyof typeof LINE_ART;

/** How a drawing arrives. Each plays once, the first time it is seen, then stays. */
export type RevealKind = "wipe-right" | "fall" | "wipe-left" | "circle" | "soft" | "rise";
const KINDS: RevealKind[] = ["wipe-right", "rise", "circle", "wipe-left", "soft", "fall"];

/** A steady pick per drawing and place, so neighbours rarely arrive the same way. */
function kindFor(seed: string): RevealKind {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return KINDS[h % KINDS.length];
}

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
  /** Arrives the first time it scrolls into view, then stays. `true` picks a
   *  way for this drawing (varied across the page); or name one. */
  reveal?: boolean | RevealKind;
  flip?: boolean;
  style?: CSSProperties;
}) {
  const url = `url(/art/line/${name}.webp)`;
  return (
    <span
      aria-hidden="true"
      className={`line-art${drift ? ` drift drift--${drift}` : ""}${reveal ? ` reveal-art reveal--${reveal === true ? kindFor(name + className) : reveal}` : ""} ${className}`}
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
