import { Settle } from "@/components/Settle";
import { LineArt, type LineArtName } from "@/components/LineArt";
import { ArtSpot } from "@/components/ArtSpot";
import type { Strand } from "@/components/journal/data";
import "./journal.css";

/* ============================================================================
   The contents: four strands as a ruled list with dotted leaders.

   REBUILT 2026-10-28 from the bench index. The same four rows now sit on
   bare paper: the strand's name on the left, a dotted leader, and the honest
   answer to what is in it on the right, the way a printed contents runs a
   name to a page number. Under each, what the strand is for, word for word
   from data.ts or the admin panel's override.

   The leader is this page's signature (docs/SUBPAGE-PLANS-2026-10-28.md,
   journal section 5). It draws itself from the name to the status as each
   row settles, and reduced motion shows it finished. The list is its own
   Settle so the draw happens when the list enters, not on page load.

   The names are h2s: on the index they follow the h1 directly, and on a
   missing post they follow that page's h1, so a level is never skipped.

   No note above the list, no heading reading the list out, no icons: four
   strand icons on a journal with no posts would be the tell.
   ========================================================================== */

export interface ContentsRow extends Strand {
  /** Published pieces in this strand. Counted from the CMS, never guessed. */
  count: number;
}

/* One drawing per strand, by position, cycled if the CMS adds strands: a bee
   for the research, a caterpillar for the making, a hen for parents helping
   parents, a squirrel for building the company. They sit at the right under
   the leader, where the row was empty paper. */
const STRAND_ART: LineArtName[] = ["bee", "caterpillar", "hen", "squirrel"];

export function Contents({ rows, preparing = "In preparation" }: { rows: ContentsRow[]; preparing?: string }) {
  return (
    <Settle as="ol" className="border-t-[1.5px] border-rule">
      {rows.map((row, i) => {
        const status =
          row.count > 0 ? `${row.count} ${row.count === 1 ? "piece" : "pieces"}` : preparing;
        return (
          <li key={row.slug} className="border-b-[1.5px] border-rule py-7 lg:py-9">
            <div className="jr-row">
              <h2 data-cms-block={`strand.${row.slug}.name`} className="t-h3 text-ink">{row.name}</h2>
              <span className="leader" aria-hidden="true" />
              {status && (
                <p data-cms-block={row.count > 0 ? undefined : "strands.preparing"} className="tnum font-mono text-[13px] uppercase tracking-[0.14em] text-muted sm:text-[14px]">
                  {status}
                </p>
              )}
            </div>
            <div className="mt-3 flex items-start justify-between gap-6 sm:gap-10">
              {row.blurb ? <p data-cms-block={`strand.${row.slug}.description`} className="t-body min-w-0 max-w-[54ch] text-body">{row.blurb.replace(/^[ \t]*#{1,6}[ \t]+.*(\n+|$)/gm, "")}</p> : <span />}
              {/* The first four are picture spots the editor can fill; a
                  fifth strand onwards keeps its drawing. */}
              {i < STRAND_ART.length ? (
                <ArtSpot
                  page="journal"
                  k={`spot.strand-${i + 1}`}
                  art={STRAND_ART[i]}
                  reveal
                  tone="var(--color-muted)"
                  opacity={0.6}
                  flip={i % 2 === 1}
                  className="mt-1 w-16 shrink-0 sm:w-24 lg:mr-[8%] lg:w-32"
                />
              ) : (
                <LineArt
                  name={STRAND_ART[i % STRAND_ART.length]}
                  reveal
                  tone="var(--color-muted)"
                  opacity={0.6}
                  flip={i % 2 === 1}
                  className="mt-1 w-16 shrink-0 sm:w-24 lg:mr-[8%] lg:w-32"
                />
              )}
            </div>
          </li>
        );
      })}
    </Settle>
  );
}
