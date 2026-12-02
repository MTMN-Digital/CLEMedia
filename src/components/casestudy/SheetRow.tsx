import type { ReactNode } from "react";

/* ============================================================================
   One row of the protocol sheet.

   A margin column carrying ONE mono label (the section's heading, set small
   and tracked, sticky beside its content at `lg`) and a content column. A
   1.5px hairline above. The label is a plain string on purpose: the margin
   takes no numeral and no display face. Numbered margins belong to the two
   documents (/ethical-ai and the legal pages); this sheet uses labels alone.

   On a phone the margin becomes a single mono line above the content, and
   the full-width hairlines keep the page reading as one ruled sheet.

   A hidden label (empty string) leaves the margin column empty at `lg` so the
   content keeps its place, and drops the heading on a phone.
   ========================================================================== */

export function SheetRow({
  id,
  label,
  blockKey,
  children,
}: {
  children: ReactNode;
  id: string;
  label: string;
  /** The block the label shows, for the admin preview. */
  blockKey?: string;
}) {
  return (
    <section
      aria-labelledby={label ? id : undefined}
      className="proto-row hairline grid gap-y-5 py-10 sm:py-12 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-x-12 lg:py-14"
    >
      {label ? (
        <h2
          id={id}
          data-cms-block={blockKey}
          className="font-mono text-[14px] font-normal uppercase leading-[1.7] tracking-[0.16em] text-body lg:sticky lg:top-28 lg:self-start"
        >
          {label}
        </h2>
      ) : (
        <div aria-hidden="true" className="hidden lg:block" />
      )}
      <div className="max-w-[72rem]">{children}</div>
    </section>
  );
}
