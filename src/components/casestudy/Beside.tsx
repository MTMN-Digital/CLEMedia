import type { ReactNode } from "react";
import { LineArt, type LineArtName } from "@/components/LineArt";

/* ============================================================================
   A row's words with a drawing beside them.

   At `xl` the words keep their reading measure in the first column and a
   drawing stands in the second, so a row of plain text no longer leaves the
   right half of the sheet empty. Below `xl` the drawing comes after the
   words, small and centred, as a pause before the next row. Decorative.
   ========================================================================== */

export function Beside({
  art,
  flip = false,
  wideOnly = false,
  children,
}: {
  art: LineArtName;
  flip?: boolean;
  /** No drawing below `xl` (where the next row already brings one). */
  wideOnly?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="grid items-center gap-y-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] xl:gap-x-14 2xl:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
      <div className="min-w-0">{children}</div>
      <div aria-hidden="true" className={`mx-auto w-32 sm:w-40 xl:w-full xl:max-w-[18rem] ${wideOnly ? "hidden xl:block" : ""}`}>
        <LineArt name={art} reveal flip={flip} tone="var(--color-muted)" opacity={0.5} className="w-full" />
      </div>
    </div>
  );
}
