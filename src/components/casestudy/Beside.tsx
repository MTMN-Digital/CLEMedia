import type { ReactNode } from "react";
import { LineArt, type LineArtName } from "@/components/LineArt";
import { ArtSpot } from "@/components/ArtSpot";

/* ============================================================================
   A row's words with a drawing beside them.

   At `xl` the words keep their reading measure in the first column and a
   drawing stands in the second, so a row of plain text no longer leaves the
   right half of the sheet empty. Below `xl` the drawing comes after the
   words, small and centred, as a pause before the next row. With `spot` the
   drawing is a picture spot on the case-study page (ArtSpot): the editor can
   put a picture in its place.
   ========================================================================== */

export function Beside({
  art,
  flip = false,
  wideOnly = false,
  spot,
  children,
}: {
  art: LineArtName;
  flip?: boolean;
  /** No drawing below `xl` (where the next row already brings one). */
  wideOnly?: boolean;
  /** Picture spot key, registered with spot() in casestudy/cms.ts. */
  spot?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid items-center gap-y-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] xl:gap-x-14 2xl:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
      <div className="min-w-0">{children}</div>
      <div aria-hidden={spot ? undefined : true} className={`mx-auto w-32 sm:w-40 xl:w-full xl:max-w-[18rem] ${wideOnly ? "hidden xl:block" : ""}`}>
        {spot ? (
          <ArtSpot page="case-study" k={spot} art={art} reveal flip={flip} tone="var(--color-muted)" opacity={0.5} className="w-full" />
        ) : (
          <LineArt name={art} reveal flip={flip} tone="var(--color-muted)" opacity={0.5} className="w-full" />
        )}
      </div>
    </div>
  );
}
