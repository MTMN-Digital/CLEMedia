import type { ReactNode } from "react";

/* ============================================================================
   The margin of the Responsible AI document.

   At `xl` the body is two columns: the clause on the left at its reading
   measure, and this margin on the right, in the same grid row, so whatever is
   here sits beside the clause it belongs to and rides down with it (sticky)
   while that clause is read. Below `xl` there is no room for a margin: a
   `wideOnly` margin disappears and the rest sit between clauses, centred,
   which is where a long run of text wants a break.

   A pull-quote repeats the clause's own words, so it is hidden from screen
   readers, which meet the words once, in the clause. The drawings are picture
   spots (ArtSpot): decorative until the editor uploads a picture, whose alt
   text a screen reader then reads, so the margin itself is not hidden.
   ========================================================================== */

export function Margin({
  children,
  first = false,
  wideOnly = false,
}: {
  children: ReactNode;
  /** Beside clause 1, which has no top padding. */
  first?: boolean;
  /** Only in the margin at `xl`; nothing between clauses below it. */
  wideOnly?: boolean;
}) {
  return (
    <div
      className={`${wideOnly ? "hidden xl:block" : "mt-12 sm:mt-14"} xl:!col-start-2 xl:mt-0 ${first ? "xl:pt-0" : "xl:pt-11"}`}
    >
      <div className="scroll-rise mx-auto max-w-[22rem] text-center xl:sticky xl:top-32">{children}</div>
    </div>
  );
}

/** A line of the document set large, between two short red rules. */
export function PullQuote({ children, className = "" }: { className?: string; children: ReactNode }) {
  return (
    <figure aria-hidden="true" className={className}>
      <span aria-hidden="true" className="mx-auto block h-0 w-10 border-t-2 border-red" />
      <blockquote className="mt-5 text-balance font-display text-[1.6rem] leading-[1.22] text-ink sm:text-[1.85rem] xl:text-[1.4rem] 2xl:text-[1.65rem]">{children}</blockquote>
      <span aria-hidden="true" className="mx-auto mt-5 block h-0 w-10 border-t-2 border-red" />
    </figure>
  );
}

/** The first sentence of a paragraph, or the whole of it when it has one. */
export function firstSentence(text: string) {
  const t = text.trim();
  const m = t.match(/^.+?[.!?](?=\s|$)/);
  return (m ? m[0] : t).replace(/\.+$/, ".");
}
