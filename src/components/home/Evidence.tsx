import { Settle } from "@/components/Settle";
import { DrawnRule } from "@/components/draw/kit";
import { useList, useBlock } from "@/lib/content";
import { COPY } from "@/components/home/copy";
import { FINDINGS } from "@/components/home/lists";

/* ============================================================================
   The evidence, as three figures with the paper each comes from.

   WHY IT EXISTS. From the client's creative director's revision of the home
   page, 2026-10-13. It is the one section in that deck the site had nothing
   like, and it is aimed squarely at audiences two and three in the brief:
   a broadcaster or an educator asking what this company's claim about calm
   media is actually founded on.

   EVERY FIGURE IS SOMEONE ELSE'S AND SAYS SO. Nothing here is CLÉ's own
   measurement, which is the whole reason this section can ship while the
   section under it cannot: these are published results with a journal, a year
   and a link to the paper. The site's rule against invented statistics is not
   bent by citing somebody else's, as long as the citation is real and the
   reader can get to it in one click. All three were checked against the actual
   papers before they were typed, and all three links resolve.

   THE THIRD CARD IS NOT THE DECK'S. The deck leads it with "35 studies pooled
   in a 2025 meta-analysis". That paper is real (Hinten, Scarf and Imuta,
   Developmental Science, 2025) but it is two analyses, 19 studies on pace and
   16 on fantasy, and nothing published says those sets do not overlap, so 35
   is a number nobody can stand over. The card leads on the fantasy analysis,
   which is the one being cited, at its real count.

   AND THE FINDING CUTS ACROSS THE DECK'S OWN READING. That meta-analysis
   found NO consistent short-term effect of pace. What it found was an effect
   of fantastical content. A company that sells "calm" and cites this paper
   loosely is handing a hostile reader a stick; read properly it is a better
   argument than the deck's, because it says the thing that matters is not how
   fast an episode is cut but whether a four-year-old is being shown one
   impossible event after another. That is a claim about content, which is
   what this company actually controls.

   ON THE GROVE. Cream figures on the show's green. The deck sets its own
   numerals in green on tan, which would make green a second accent on a site
   whose single accent is the show's red and means a thing has been stopped.
   Green is a room here, not a highlight.
   ========================================================================== */

/* A figure is meant to be a number ("9", "1", "16"), but the editor can type
   words ("Co-viewing", "Learning through play"), and a phrase set at 76px in
   a third of the row broke mid-word and ran off the right edge at 768. Short
   figures keep the display size; anything longer steps down to heading size,
   where a phrase still wraps on word boundaries. */
const SHORT_FIGURE = 5;

/* The editor writes **bold** in the admin out of habit; the stars were being
   printed. A pair of double stars renders as strong. */
function withBold(text: string) {
  return text.split(/\*\*([^*]+)\*\*/).map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part,
  );
}

export function Evidence({ headingId }: { headingId: string }) {
  /* The heading and the findings (evidence.findings) are editable from the admin. */
  const heading = useBlock("home", "evidence.heading", COPY["evidence.heading"]);
  const findings = useList("home", "evidence.findings", FINDINGS);
  const note = useBlock("home", "evidence.note", COPY["evidence.note"]);
  return (
    <>
      {/* THE OPENER IS ONE LINE, 2026-10-27. It was a heading that filed the
          section ("What the research says about fast, chaotic media for young
          children") over a grey three line paragraph that contained the only
          sentence anybody would stop for. Its replacement, "None of this is
          ours.", read as a disclaimer and the client called it horrible, so
          the heading now says plainly what the three figures are.
          The rest of it has not been cut: it has moved to the foot of the
          band, set wide and small, directly above the three journal links it
          is actually talking about. */}
      {heading && (
        <Settle>
          <h2 id={headingId} className="t-h2 mx-auto max-w-[20ch] break-words text-center [text-wrap:balance]" data-cms-block="evidence.heading">{heading}</h2>
        </Settle>
      )}

      {/* A ruled set, not three cards. The rule over each figure is the only
          furniture: boxing them would make three tiles of a thing that is
          already three of a kind, which is the tell this site spent a fortnight
          getting out of its other sections. */}
      {findings.length > 0 && (
      <div data-cms-block="evidence.findings">
      <Settle className="mt-14 grid gap-x-12 gap-y-12 md:grid-cols-3 lg:mt-20 lg:gap-x-16">
        {findings.map((f, i) => (
          <div key={`${i}-${f.source}`} className="min-w-0 pt-1">
            <DrawnRule v={i} className="mb-7" />
            <p
              className={
                f.figure.length > SHORT_FIGURE
                  ? "break-words font-display text-[clamp(2rem,1.6rem+1.4vw,2.875rem)] leading-[1.02] tracking-[-0.02em] [text-wrap:balance]"
                  : "break-words font-display text-[clamp(3rem,2rem+3.4vw,4.75rem)] leading-[0.92] tracking-[-0.03em]"
              }
            >
              {f.figure}
              {f.unit && (
                <span /* NO `opacity-80` SINCE 2026-10-13. It was fine on the olive and fails on
                     the garden ground this band now stands on: the mobile sweep caught it
                     at 4.42 against rgb(97,99,77), under AA. 0.88 is the lowest that
                     passes and clears the worst pixel by 0.02, which is not a margin.
                     The unit is full cream instead: a 1rem body label beside a 4.75rem
                     display numeral was never relying on opacity to be subordinate. */
                  className="ml-2.5 inline-block whitespace-nowrap align-baseline font-body text-[clamp(1rem,0.85rem+0.5vw,1.25rem)] font-normal tracking-normal">
                  {f.unit}
                </span>
              )}
            </p>
            <p className="t-body mt-5 max-w-[34ch] break-words">{withBold(f.body)}</p>
            {/* The citation IS the link. A separate "read more" would be a
                fourth thing to click under three figures, and the reader who
                wants the paper is looking at the journal name already. */}
            <a
              href={f.href}
              target="_blank"
              rel="noopener noreferrer"
              /* `pt-4` with `mt-2` rather than `mt-6` on its own: the box is
                 unchanged on the page and the target grows upward into the
                 space that was margin. 11.5px of mono set a 19px high box,
                 which is the one thing on this site measured under the 24px
                 WCAG 2.2 target minimum. Top padding only, because
                 `.link-draw` paints its rule at `background-position: 0 100%`
                 and any bottom padding drops the underline off the word. */
              className="link-draw mt-2 inline-block max-w-full break-words pt-4 font-mono text-[13.5px] uppercase tracking-[0.14em]"
            >
              {f.source}
            </a>
          </div>
        ))}
      </Settle>
      </div>
      )}

      {/* The moved clause. Set at body size across the whole container, which
          is the one text shape this page did not own: every other paragraph on
          it is between 620 and 700 pixels wide, so a single line running the
          full measure reads as a different kind of remark rather than as
          another block. */}
      {note && (
        <Settle>
          <p className="t-body mx-auto mt-10 max-w-[62ch] break-words text-center [text-wrap:balance] lg:mt-12" data-cms-block="evidence.note">
            {note}
          </p>
        </Settle>
      )}
    </>
  );
}
