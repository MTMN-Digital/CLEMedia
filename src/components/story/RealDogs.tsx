import type { CSSProperties } from "react";
import { Settle } from "@/components/Settle";
import { Figure } from "@/components/Figure";
import { DrawnRule, DrawnBox } from "@/components/draw/kit";
import { ASSETS, type AssetKey } from "@/lib/brand";
import { useImageBlock, useList, useHidden, useBlock } from "@/lib/content";
import { COPY, DOG_ROWS } from "./copy";
import "./dogs.css";

/* ============================================================================
   The eight photographs of the real Finn and Fia.

   UNCROPPED, 2026-10-28. The four by four mosaic before this cut every
   photograph to a cell shape it was not taken in, and the client asked for
   less cropping and more room. Each picture now keeps its own shape: one row
   per dog, every picture in the row at the same height, its width in
   proportion to its own aspect, so the row fills the measure with nothing
   cut. Each is printed in a drawn frame with a margin of paper, the same
   treatment the garden and the film take further up the page. Under 760px
   the rows wrap two across and the heights stop matching, which is the
   honest cost of not cropping.
   ========================================================================== */

const ROWS: { shots: AssetKey[]; name: string }[] = [
  { name: "Finn, the fawn pug", shots: ["dog.finn-1", "dog.finn-3", "dog.finn-2", "dog.finn-4"] },
  { name: "Fia, the black pug", shots: ["dog.fia-2", "dog.fia-1", "dog.fia-3", "dog.fia-4"] },
];

const ALL_SHOTS = ROWS.flatMap((r) => r.shots);

export function RealDogs({ headingId }: { headingId: string }) {
  /* Each photo is an image slot keyed by its asset ("dog.finn-1"), so Conor
     can swap any of the eight in the admin. ALL_SHOTS is a module constant,
     so the hooks below run in the same order on every render. */
  const swaps = Object.fromEntries(ALL_SHOTS.map((a) => [a, useImageBlock("story", a)]));
  const hiddenShots = Object.fromEntries(ALL_SHOTS.map((a) => [a, useHidden("story", a)]));
  const heading = useBlock("story", "dogs.heading", COPY["dogs.heading"]);
  const note = useBlock("story", "dogs.note", COPY["dogs.note"]);
  const names = useList("story", "dogs.rows", DOG_ROWS);
  return (
    <>
      <DrawnRule v={2} className="mb-10 lg:mb-14" />
      {heading && (
        <Settle>
          <h2 id={headingId} className="t-h2" data-cms-block="dogs.heading">
            {heading}
          </h2>
        </Settle>
      )}

      <Settle className="dogs">
        {ROWS.map((row, r) => {
          const shots = row.shots.filter((a) => !hiddenShots[a]);
          const name = names.length ? (names[r]?.name ?? row.name) : "";
          if (!shots.length && !name) return null;
          return (
          <figure key={row.name} className="dogs__row-wrap">
            {shots.length > 0 && (
            <ul className="dogs__row">
              {row.shots.map((a, i) => {
                if (hiddenShots[a]) return null;
                const { width, height } = ASSETS[a];
                return (
                  <li key={a} className="dogs__shot" style={{ "--ratio": width / height } as CSSProperties}>
                    <div className="letter-print" data-cms-block={a}>
                      <DrawnBox v={r * 4 + i} />
                      <Figure asset={a} override={swaps[a]} rounded="rounded-none" sizes="(min-width: 760px) 25vw, 46vw" />
                    </div>
                  </li>
                );
              })}
            </ul>
            )}
            {name && (
            <figcaption data-cms-block="dogs.rows" className="mt-3 font-mono text-[13px] leading-[1.6] tracking-[0.02em] text-body">
              {name}
            </figcaption>
            )}
          </figure>
          );
        })}
      </Settle>
      {/* `text-body`, not muted: this line sits at the foot of the band where
          the paper is lightest and muted is the floor of AA there. */}
      {note && (
        <p className="ml-auto mt-6 max-w-[44ch] text-right font-mono text-[13px] leading-[1.6] tracking-[0.02em] text-body" data-cms-block="dogs.note">
          {note}
        </p>
      )}
    </>
  );
}
