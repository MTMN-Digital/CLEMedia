import { type ReactNode, useState } from "react";
import { Seo } from "@/components/Seo";
import { DisclosurePanel, Container, Section } from "@/components/ui";
import { TLink } from "@/components/shop/bits";
import { CmsSlot } from "@/components/CmsSlot";
import { ArtBackdrop } from "@/components/LineArt";
import { ArtSpot } from "@/components/ArtSpot";
import { PageSections } from "@/components/PageSections";
import { IconExternal, IconArrow } from "@/components/icons";
import { Shelf, ShelfComing } from "@/components/shop/Shelf";
import { fileFormat, categoryOf, bundleParts, useProducts, formatLabel, formatPrice } from "@/components/shop/catalogue";
import { COPY } from "@/components/shop/copy";
import { REFUSAL_ITEMS } from "@/components/shop/lists";
import { useList, useSectionHidden, useSetting, useBlock } from "@/lib/content";
import type { Product, AppSetting, ProductCategory } from "@/lib/types";
import { SITE, APP_LAUNCHED } from "@/lib/site";
import "@/components/shop/catalogue.css";

/* ============================================================================
   The shop, rebuilt as a catalogue on 2026-10-28
   (docs/SUBPAGE-PLANS-2026-10-28.md, "## shop").

   WHAT WAS WRONG. The page opened on the home hero's frame (an ink panel, a
   pink claim, two pills), then spent 900 pixels drawing a crossed-out
   checkout, listed three kinds of thing that were not on sale, repeated the
   purchase terms on the bench and closed on a navy band. Four and a half
   thousand pixels selling the absence of a product while eighteen real
   covers sat in the client's Drive.

   WHAT IT IS NOW. A shelf. The title is a shelf label ("Episode packs", a
   noun), the status line under it counts what the database holds, and the
   first thing on the page at both widths is the covers themselves: one pack
   per episode, every cover the same size at the true A4 landscape proportion
   of the file the buyer prints, standing on the one dark band the page has.
   Under the shelf, where a catalogue prints its illustrator, the one
   descriptive sentence and the credit. Under that, the purchase terms as a
   footnote strip, with the five code-checkable refusals behind a disclosure.
   Then one line and two links, then the footer.

   NOTHING HERE STATES A PRICE OR A COUNT. The shelf reads `products` as it
   always did: titles, slugs, prices and running order come from the admin.
   The book counts come from src/lib/books.ts, which /app prints identically.
   The only static artwork is the cover and sample pages rendered from the
   Drive (components/shop/samples.ts), used when a row has no uploaded
   thumbnail; a row that names no episode gets none of it.

   THE WORDS ARE EDITABLE. Every heading, lead and closing line comes through
   useBlock with components/shop/copy.ts as the default, so an empty
   content_blocks table renders this page exactly as written.
   ========================================================================== */

const APP_DEFAULT: AppSetting = { launched: APP_LAUNCHED, target_window: null, app_store_url: null, play_store_url: null };

/** The show's title in running text is set as a citation, never as an
 *  emphasis. The editable sentence stays one plain string; this finds the
 *  title in it and wraps that part. */
function withCite(text: string): ReactNode {
  const title = `${SITE.showName}®`;
  const i = text.indexOf(title);
  if (i === -1) return text;
  return (
    <>
      {text.slice(0, i)}
      <cite className="italic">{title}</cite>
      {text.slice(i + title.length)}
    </>
  );
}

/** "{n} packs · {price} each · zip of PDFs", every figure from the rows. When
 *  the rows carry different prices the segment reads "from" the lowest. */
function statusLine(rows: Product[]): string {
  const n = rows.length;
  const prices = rows.map((p) => p.price_cents);
  const min = Math.min(...prices);
  const same = prices.every((c) => c === min);
  const currency = rows[0].currency;
  const price = same ? `${formatPrice(min, currency)} each` : `from ${formatPrice(min, currency)}`;
  const formats = new Set(rows.map((p) => fileFormat(p.file_path)));
  const format = formats.size === 1 ? formatLabel([...formats][0]) : null;
  return [`${n} ${n === 1 ? "pack" : "packs"}`, price, format].filter(Boolean).join(" · ");
}

/* 0011. The shelves, in the order the page shows them. Each has its own
   heading and intro block and its own registry section, so the editor can
   reword or hide one shelf without touching the others. */
const SHELVES: { section: string; heading: string; intro: string; category: ProductCategory }[] = [
  { category: "colouring", section: "Colouring books", heading: "shelf.colouring.heading", intro: "shelf.colouring.intro" },
  { category: "activity", section: "Activity books", heading: "shelf.activity.heading", intro: "shelf.activity.intro" },
  { category: "learning", section: "Offline learning experiences", heading: "shelf.learning.heading", intro: "shelf.learning.intro" },
  { category: "bundle", section: "Bundles", heading: "shelf.bundle.heading", intro: "shelf.bundle.intro" },
];

/** Per-episode bundles by episode, then the whole-series bundle; other
 *  shelves keep the admin's running order. */
function shelfRows(all: Product[], category: ProductCategory): Product[] {
  const rows = all.filter((p) => categoryOf(p) === category);
  if (category !== "bundle") return rows;
  const ep = (p: Product) => (p.episode == null ? Number.MAX_SAFE_INTEGER : p.episode);
  return [...rows].sort((a, b) => ep(a) - ep(b));
}

/** One shelf: its heading and intro on the bench, then the covers. Renders
 *  nothing when it has no products or the editor hid it. */
function ShelfBlock({
  shelf,
  children,
  first,
}: {
  children: ReactNode;
  first: boolean;
  shelf: (typeof SHELVES)[number];
}) {
  const heading = useBlock("shop", shelf.heading, COPY[shelf.heading]);
  const intro = useBlock("shop", shelf.intro, COPY[shelf.intro]);
  return (
    <div className={first ? "" : "mt-16 sm:mt-24"}>
      {heading && (
        <h2 data-cms-block={shelf.heading} className="t-h3 mx-auto max-w-[24ch] break-words text-center">
          {heading}
        </h2>
      )}
      {intro && (
        <p data-cms-block={shelf.intro} className={`t-body mx-auto max-w-[52ch] break-words text-center ${heading ? "mt-2" : ""}`}>
          {intro}
        </p>
      )}
      <div className={heading || intro ? "mt-8 sm:mt-10" : ""}>{children}</div>
    </div>
  );
}

export default function Shop() {
  const { launched } = useSetting("app", APP_DEFAULT);
  const products = useProducts();
  const [open, setOpen] = useState(false);
  const refusals = useList("shop", "terms.items", REFUSAL_ITEMS);
  const hideShelf = useSectionHidden("shop", "The shelf");
  const hideBuying = useSectionHidden("shop", "How buying works");
  const hideNothing = useSectionHidden("shop", "When nothing shows");
  const hideClosing = useSectionHidden("shop", "Closing");
  const hideTop = useSectionHidden("shop", "Top of the page");
  const hiddenShelves = {
    colouring: useSectionHidden("shop", "Colouring books"),
    activity: useSectionHidden("shop", "Activity books"),
    learning: useSectionHidden("shop", "Offline learning experiences"),
    bundle: useSectionHidden("shop", "Bundles"),
  } as Record<ProductCategory, boolean>;
  const bundleItems = useBlock("shop", "shelf.bundle.items", COPY["shelf.bundle.items"]);
  const c = {
    label: useBlock("shop", "shelf.label", COPY["shelf.label"]),
    title: useBlock("shop", "shelf.title", COPY["shelf.title"]),
    creditLead: useBlock("shop", "credit.lead", COPY["credit.lead"]),
    creditBooks: useBlock("shop", "credit.books", COPY["credit.books"]),
    creditIllustrator: useBlock("shop", "credit.illustrator", COPY["credit.illustrator"]),
    termsLine: useBlock("shop", "terms.line", COPY["terms.line"]),
    termsToggle: useBlock("shop", "terms.toggle", COPY["terms.toggle"]),
    emptyLine: useBlock("shop", "empty.line", COPY["empty.line"]),
    failedLead: useBlock("shop", "failed.lead", COPY["failed.lead"]),
    failedLine: useBlock("shop", "failed.line", COPY["failed.line"]),
    closeLine: useBlock("shop", "close.line", COPY["close.line"]),
    statusLoading: useBlock("shop", "status.loading", COPY["status.loading"]),
    statusFailed: useBlock("shop", "status.failed", COPY["status.failed"]),
    closeShow: useBlock("shop", "close.show", COPY["close.show"]),
    closeLive: useBlock("shop", "close.app.live", COPY["close.app.live"]),
    coming: useBlock("shop", "shelf.coming", COPY["shelf.coming"]),
    seoTitle: useBlock("shop", "seo.title", COPY["seo.title"]),
    seoDescription: useBlock("shop", "seo.description", COPY["seo.description"]),
  };

  /* The status row says only what the catalogue has established: a count and
     a price once it has answered, "loading" before, and after a failure that
     it failed, nothing about what is on sale. */
  const status =
    products.state === "ready"
      ? statusLine(products.data.some((p) => categoryOf(p) !== "bundle") ? products.data.filter((p) => categoryOf(p) !== "bundle") : products.data)
      : products.state === "loading"
        ? c.statusLoading
        : products.state === "failed"
          ? c.statusFailed
          : null;
  const statusKey = products.state === "loading" ? "status.loading" : products.state === "failed" ? "status.failed" : undefined;

  const shelved = true;
  const shelves =
    products.state === "ready"
      ? SHELVES.filter((sh) => !hiddenShelves[sh.category])
          .map((shelf) => ({ shelf, rows: shelfRows(products.data, shelf.category) }))
          .filter((x) => x.rows.length > 0)
      : [];
  /* The bench renders only when it has something on it. */
  const benchHasContent = products.state === "ready" ? shelves.length > 0 : !hiddenShelves.activity;

  /* A hidden block or section leaves nothing behind: each part below renders
     only when it has words, and a Section only when one part does. */
  const showHead = !hideShelf && Boolean(c.label || c.title || status);
  const showEmpty = !hideNothing && products.state === "empty" && Boolean(c.emptyLine);
  const showFailed = !hideNothing && products.state === "failed" && Boolean(c.failedLead || c.failedLine);
  const showStrip = !hideBuying && Boolean(c.termsLine);
  const showToggle = !hideBuying && Boolean(c.termsToggle) && refusals.length > 0;
  const showClosing = !hideClosing;

  return (
    <>
      <Seo
        title={c.seoTitle || COPY["seo.title"]}
        description={c.seoDescription || COPY["seo.description"]}
        path="/shop"
      />

      {/* ═══ THE OPENING. Three short lines on paper: the label, the shelf's
          name, the catalogue's status. In view at load, so it does not
          animate; the shelf below it is the page's one entrance. ═══ */}
      <PageSections page="shop" sections={[
      { id: "Top of the page", pinned: true, node: !hideTop && (showHead || showEmpty || showFailed) && (
        <Section as="div" pad={["tight", "close"]} className="relative isolate overflow-hidden">
          <Container width="wide">
            <div className="grid items-end gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
            <div className="min-w-0 break-words">
            {showHead && c.label && (
              <p data-cms-block="shelf.label" className="font-mono text-[13px] uppercase tracking-[0.12em] text-body sm:text-[14px]">{c.label}</p>
            )}
            {showHead && c.title && (
              <h1 id="shop-h" data-cms-block="shelf.title" className="t-h1 mt-6 max-w-[18ch]">{c.title}</h1>
            )}
            {showHead && status && (
              <p data-cms-block={statusKey} className="tnum mt-3.5 font-mono text-[14px] leading-[1.6] text-body" role="status">
                {status}
              </p>
            )}
            {showEmpty && <p data-cms-block="empty.line" className="t-lead mt-6 max-w-[40ch] text-ink">{c.emptyLine}</p>}
            {showFailed && (
              <>
                {c.failedLead && <p data-cms-block="failed.lead" className="t-lead mt-6 max-w-[40ch] text-ink">{c.failedLead}</p>}
                {c.failedLine && <p data-cms-block="failed.line" className="t-body mt-4 max-w-[46ch] text-body">{c.failedLine}</p>}
              </>
            )}
            </div>
            {/* Two pugs settled at the end of the shelf label, drawn in as
                the page opens; the right half no longer sits empty. */}
            <ArtSpot page="shop" k="spot.opening" art="pugs-calm" reveal tone="var(--color-muted)" opacity={0.55} className="w-[clamp(15rem,24vw,24rem)] max-md:hidden md:-mb-2" />
            </div>
          </Container>
        </Section>
      ) },

      { id: "The shelf", node: <>
      {/* ═══ THE SHELF. The page. One bench band, used once, so the covers
          (cream and tan) read as printed things on a surface. Six empty
          slots while the catalogue answers; nothing at all when it has
          nothing or failed. ═══ */}
      {shelved && !hideShelf && benchHasContent && (
        <Section className="bench overflow-hidden" pad="normal" labelledBy="shop-h">
          {/* In the margins around the covers at wide screens, between the
              rows on a phone: the bench's own garden, in cream. */}
          <ArtBackdrop
            tone="var(--color-raised)"
            opacity={0.12}
            items={[
              { name: "bird-flying", top: "3%", right: "2%", width: "clamp(8rem,13vw,15rem)", drift: "up" },
              { name: "bee", top: "38%", left: "1%", width: "clamp(6rem,9vw,11rem)", drift: "fast", rotate: -8 },
              { name: "flowers", top: "74%", right: "-2%", width: "clamp(10rem,16vw,19rem)", drift: "slow" },
            ]}
          />
          <Container width="wide">
            {products.state === "ready" ? (
              shelves.map(({ shelf, rows }, i) => (
                <ShelfBlock key={shelf.category} shelf={shelf} first={i === 0}>
                  <Shelf
                    products={rows}
                    meta={
                      shelf.category === "bundle"
                        ? (b) => {
                            const n = bundleParts(b, products.data).length;
                            return `${n}${bundleItems ? ` ${bundleItems}` : ""}`;
                          }
                        : undefined
                    }
                  />
                </ShelfBlock>
              ))
            ) : hiddenShelves.activity ? null : (
              /* While loading, and when nothing is on sale, the six activity
                 books stand under their own heading, as they will once the
                 shelf answers. */
              <ShelfBlock shelf={SHELVES[1]} first>
                {products.state === "loading" ? <ShelfComing pending coming={c.coming} /> : <ShelfComing coming={c.coming} />}
              </ShelfBlock>
            )}
          </Container>
        </Section>
      )}

      {shelved && !hideShelf && (
        /* ═══ THE CREDIT LINE. Where a catalogue prints its illustrator:
            one descriptive sentence, the shared book facts, the credit. ═══ */
        <Section as="div" pad={["normal", "tight"]}>
          <Container width="wide">
            <div className="mx-auto grid max-w-[68rem] items-center gap-8 md:grid-cols-[auto_minmax(0,1fr)] md:gap-14">
              <ArtSpot page="shop" k="spot.credit" art="caterpillar" reveal tone="var(--color-muted)" opacity={0.6} className="mx-auto block! w-40 md:w-[clamp(12rem,20vw,17rem)]" />
              <p data-cms-block="credit.lead" className="t-lead scroll-rise min-w-0 max-w-[58ch] break-words text-ink">
                {c.creditLead && <>{withCite(c.creditLead)} </>}{c.creditBooks && <span data-cms-block="credit.books">{c.creditBooks} </span>}{c.creditIllustrator && <span data-cms-block="credit.illustrator">{c.creditIllustrator}</span>}
              </p>
            </div>
          </Container>
        </Section>
      )}

      <CmsSlot page="shop" k="slot.after-shelf" />
      </> },

      { id: "How buying works", node: <>

      {/* ═══ THE FOOTNOTE STRIP. Every fact the old refusals ledger and
          the old docket carried, in the space of a footnote; the five
          rows themselves behind a disclosure, word for word. ═══ */}
      {shelved && (showStrip || showToggle) && (
        <Section as="div" pad={["tight", "normal"]}>
          <Container width="wide">
            {showStrip && (
              <div className="scroll-rise border-y-[1.5px] border-rule py-7">
                <p data-cms-block="terms.line" className="t-body mx-auto max-w-[72ch] break-words text-center text-ink">{c.termsLine}</p>
              </div>
            )}
            {showToggle && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  data-cms-block="terms.toggle"
                  onClick={() => setOpen((o) => !o)}
                  aria-expanded={open}
                  aria-controls="shop-refusals"
                  className="link-draw inline-flex min-h-[44px] items-center gap-2 text-center text-[15px] font-semibold text-red-deep"
                >
                  {c.termsToggle}
                  <span
                    aria-hidden="true"
                    className={`transition-transform duration-300 ease-out motion-reduce:transition-none ${open ? "rotate-90" : ""}`}
                  >
                    <IconArrow size={15} />
                  </span>
                </button>
                <DisclosurePanel id="shop-refusals" open={open}>
                  <dl data-cms-block="terms.items" className="mx-auto mt-5 max-w-[52rem] border-t-[1.5px] border-rule text-left">
                    {refusals.map((r, i) => (
                      <div
                        key={i}
                        className="grid grid-cols-1 gap-x-10 gap-y-2 border-b-[1.5px] border-rule py-6 sm:grid-cols-[11rem_minmax(0,1fr)]"
                      >
                        <dt className="text-[17px] font-semibold leading-snug text-ink">{r.title}</dt>
                        <dd>
                          <p className="t-body max-w-[54ch] text-body">{r.body}</p>
                          {/* The file that keeps the promise, as a credit: mono, in
                              its own case, because a file path uppercased is a file
                              path that does not exist. Left aligned on a phone, where
                              a right-aligned mono line orphans. */}
                          <p className="mt-3 max-w-[44ch] font-mono text-[13px] leading-[1.6] tracking-[0.02em] text-body sm:ml-auto sm:text-right">
                            {r.where}
                          </p>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </DisclosurePanel>
              </div>
            )}
          </Container>
        </Section>
      )}

      <CmsSlot page="shop" k="slot.after-buying" />
      </> },

      /* ═══ THE CLOSING. One line, two links, then the footer. The two links
          the old opening carried as pills live here, because a buyer's first
          action on this page is a cover, not a link away. ═══ */
      { id: "Closing", pinned: true, node: showClosing && (
        <Section as="div" pad={["tight", "open"]} className="relative isolate overflow-hidden">
          <ArtBackdrop
            items={[
              { name: "daisies", top: "34%", left: "-3%", width: "clamp(9rem,15vw,17rem)", drift: "slow" },
              { name: "raspberry", top: "30%", right: "1%", width: "clamp(6rem,10vw,12rem)", drift: "fast", rotate: 10 },
            ]}
          />
          <Container width="wide">
            <div className="hairline scroll-rise pt-10 text-center">
              <ArtSpot page="shop" k="spot.closing" art="robin" reveal tone="var(--color-muted)" opacity={0.6} className="mx-auto mb-5 block! w-24 sm:w-28" />
              {c.closeLine && <p data-cms-block="close.line" className="t-lead mx-auto max-w-[56ch] break-words text-ink">{c.closeLine}</p>}
              <p className="mt-4 flex flex-wrap justify-center gap-x-8 gap-y-3">
                {c.closeShow && (
                  <TLink href={SITE.showUrl} block="close.show">
                    {c.closeShow}
                    <IconExternal size={14} />
                  </TLink>
                )}
                <TLink to="/app" block={launched && c.closeLive ? "close.app.live" : undefined}>
                  {launched && c.closeLive ? `${SITE.playerName}, ${c.closeLive}` : SITE.playerName}
                  <IconArrow size={15} />
                </TLink>
              </p>
            </div>
          </Container>
        </Section>
      ) },
      ]} />
    </>
  );
}
