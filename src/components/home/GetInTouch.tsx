import { Link } from "react-router-dom";
import { Settle } from "@/components/Settle";
import { IconArrow } from "@/components/icons";
import { ArtSpot } from "@/components/ArtSpot";
import { useList, useBlock } from "@/lib/content";
import { COPY } from "@/components/home/copy";
import { ROUTES as ROUTE_DEFAULTS } from "@/components/home/lists";

/* ============================================================================
   Get in touch, split by who is asking.

   WHY IT CHANGED. From the client's creative director's revision of the home
   page, 2026-10-13. The band this replaces was one heading, one paragraph and
   one button addressed to nobody in particular, on a site whose brief puts
   investors and partners at the top of the audience list and broadcasters
   second. Naming the three readers is worth more than a general invitation,
   because the one that matters most now arrives knowing exactly which of the
   three he is.

   NOTHING WAS CUT. The paragraph that used to carry this band is the lead
   above the three columns, word for word.

   THREE LINKS TO ONE PAGE, DELIBERATELY. All three go to /contact, which has
   one form and five named people behind it. Anchors into a page that has no
   sections to anchor to would be three links that all scroll to the top and
   look broken; the word in the column is the wayfinding, and the form asks
   who you are.

   ON PAPER. The deck puts it on tan and so does this. The site spends its one
   deep band on the close, which is now the sign-up directly above the footer.

   ── NOT THREE EQUAL COLUMNS ANY MORE, 2026-10-24 ──────────────────────────
   It was three columns of a third each, every one carrying a heading, a
   sentence and the words "Get in touch" under an arrow. Three matched cards
   with three identical calls to action is the single most recognisable shape
   in generated web design, and the home page was already solving four other
   sections as an evenly divided grid, so the whole page read as one layout
   applied five times.

   WHAT REPLACED IT IS A DECISION, which is the only thing that ever fixes a
   default. These three readers are not equal: the brief puts investors and
   distribution partners at the top of the audience list and press at the
   bottom. So broadcasters take the wide column at heading size and the other
   two stack beside them, and the page says who it most wants to hear from
   instead of pretending it does not mind.

   THE WHOLE ROW IS THE LINK, so the words "Get in touch" are not printed
   three times under three arrows. Same pattern as the routes on the 404 page,
   which this site already had and should have been reusing. ========== */

/* The arrow rides on the LAST WORD, in one unbreakable run. As a separate
   inline-block it was its own break opportunity, so a heading that filled
   its measure dropped the arrow onto a line of its own. */
function lastWord(text: string) {
  const at = text.trimEnd().lastIndexOf(" ");
  return at < 0 ? ["", text.trim()] : [text.slice(0, at + 1), text.slice(at + 1).trimEnd()];
}

export function GetInTouch({ headingId }: { headingId: string }) {
  const heading = useBlock("home", "touch.heading", COPY["touch.heading"]);
  const ROUTES = useList("home", "touch.routes", ROUTE_DEFAULTS);
  return (
    <>
      {/* ONE LINE, 2026-10-27. The lead listed the audiences ("studios,
          distribution partners, educators and press") and then the three
          routes under it listed the same audiences again as links, so the
          list was printed twice inside one band. The half of the sentence that
          was not a duplicate is the heading now, and the company's name is
          already the first word of the footer directly below. */}
      {heading && (
        <Settle>
          <h2 id={headingId} className="t-h2 mx-auto max-w-[32ch] break-words text-center [text-wrap:balance]" data-cms-block="touch.heading">
            {heading}
          </h2>
        </Settle>
      )}

      {ROUTES.length > 0 && (
      <div data-cms-block="touch.routes">
      <Settle className="hairline mt-14 grid gap-x-16 gap-y-10 pt-10 lg:mt-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        {/* The one the brief puts first, at the size that says so. */}
        <div className="min-w-0">
        <Link to="/contact" className="group block">
          {/* The arrow is INLINE, after the last word. Laid out as a flex
              sibling it sat at the right edge of a 13ch block, which on a two
              line heading left it stranded in the middle of the band with
              nothing either side of it. */}
          <span className="t-h2 block max-w-[14ch] break-words font-display">
            {lastWord(ROUTES[0].who)[0]}
            <span className="whitespace-nowrap">
              {lastWord(ROUTES[0].who)[1]}
              <span className="ml-3 inline-block translate-y-[0.1em] text-muted transition-colors group-hover:text-red-deep">
                <IconArrow size={20} />
              </span>
            </span>
          </span>
          <span className="t-lead mt-5 block max-w-[38ch] text-body">{ROUTES[0].line}</span>
        </Link>
        {/* The two pugs fill the foot of the wide column, which stood empty
            beside the taller list on a desktop. A picture spot since
            2026-12-11: the editor can put a picture here instead. */}
        <div className="mt-14 hidden w-[min(24rem,78%)] lg:block">
          <ArtSpot page="home" k="spot.touch" art="pugs-calm" reveal tone="var(--color-muted)" opacity={0.55} className="w-full" />
        </div>
        </div>

        <ul className="grid content-start gap-7">
          {ROUTES.slice(1).map((r, i) => (
            <li key={`${i}-${r.who}`} className="hairline pt-7 first:border-t-0 first:pt-0 lg:first:border-t lg:first:pt-7">
              <Link to="/contact" className="group block">
                <span className="flex items-start justify-between gap-5">
                  <span className="t-h3 min-w-0 max-w-[18ch] break-words">{r.who}</span>
                  <span className="mt-1 shrink-0 text-muted transition-colors group-hover:text-red-deep">
                    <IconArrow size={16} />
                  </span>
                </span>
                <span className="t-body mt-3 block max-w-[34ch]">{r.line}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Settle>
      </div>
      )}

    </>
  );
}
