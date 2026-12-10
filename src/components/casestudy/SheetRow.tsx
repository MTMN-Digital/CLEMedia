import { type ReactNode, useLayoutEffect, useRef, useState } from "react";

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

   A ROW WITH NOTHING IN IT DOES NOT RENDER. When the editor hides every
   block inside a row (and its label), the row used to stay as an empty band
   between two hairlines. Whether the content is empty is read from the DOM
   (no text, no image, no form control), because the row cannot know which of
   its children's blocks are hidden. It is re-read when the content changes,
   so a route switch that fills an empty panel brings the row back.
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
  const body = useRef<HTMLDivElement>(null);
  const [empty, setEmpty] = useState(false);
  useLayoutEffect(() => {
    const el = body.current;
    if (!el) return;
    const check = () =>
      setEmpty(!el.textContent?.trim() && !el.querySelector("img, picture, video, iframe, input, select, textarea, button"));
    check();
    const watch = new MutationObserver(check);
    watch.observe(el, { childList: true, subtree: true, characterData: true });
    return () => watch.disconnect();
  }, []);
  return (
    <section
      hidden={empty || undefined}
      aria-labelledby={label ? id : undefined}
      className="proto-row hairline grid gap-y-5 py-10 sm:py-12 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-x-12 lg:py-14"
    >
      {label ? (
        <h2
          id={id}
          data-cms-block={blockKey}
          className="min-w-0 break-words font-mono text-[14px] font-normal uppercase leading-[1.7] tracking-[0.16em] text-body lg:sticky lg:top-28 lg:self-start"
        >
          {label}
        </h2>
      ) : (
        <div aria-hidden="true" className="hidden lg:block" />
      )}
      <div ref={body} className="min-w-0 max-w-[72rem] break-words">{children}</div>
    </section>
  );
}
