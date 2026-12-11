import { useRef, useState } from "react";
import { Seo } from "@/components/Seo";
import { Settle } from "@/components/Settle";
import { ProductionFlat } from "@/components/ethical-ai/ProductionFlat";
import { EpisodeSequence } from "@/components/ethical-ai/EpisodeSequence";
import { TheLineTable } from "@/components/ethical-ai/TheLineTable";
import { ToolsTable } from "@/components/ethical-ai/ToolsTable";
import { ForTheChild } from "@/components/ethical-ai/ForTheChild";
import { STATIONS } from "@/components/ethical-ai/stations";
import { APPROVED_BY, ADOPTED, REVISED } from "@/components/ethical-ai/document";
import { COPY } from "@/components/ethical-ai/copy";
import { QUESTION_ITEMS, PHASE_ITEMS, COMMITMENT_ITEMS, REFUSAL_ITEMS } from "@/components/ethical-ai/lists";
import { Clause, Status, SubClause } from "@/components/ethical-ai/Clause";
import { FOR_ITEMS } from "@/components/ethical-ai/lists";
import { CmsSlot } from "@/components/CmsSlot";
import { ArtBackdrop } from "@/components/LineArt";
import { ArtSpot } from "@/components/ArtSpot";
import { PageSections } from "@/components/PageSections";
import { resolveOrder } from "@/lib/pages";
import { ORDER } from "@/components/ethical-ai/order";
import { Margin, firstSentence, PullQuote } from "@/components/ethical-ai/Margin";
import {
  DocFoot,
  useActiveSection,
  DocContents,
  longDate,
  DocPublisher,
  REVISED_LABEL,
  DOC_GRID,
  DocSheet,
  DocumentsShelf,
} from "@/components/doc";
import { TextLink, Container, DisclosurePanel, Section } from "@/components/ui";
import { IconArrow } from "@/components/icons";
import { useSectionHidden, useList, useBlock } from "@/lib/content";
import "@/components/ethical-ai/pos.css";

/* ============================================================================
   Responsible AI: the company's position, published as a document.

   The most important trust page on the site, for investors and educators. A
   company that makes children's media with AI tools has to say exactly what
   the tools do, what people decide, and where the work can be stopped.

   REBUILT 2026-10-28 (docs/SUBPAGE-PLANS-2026-10-28.md, "## ethical-ai").
   The page used to open on a dark panel with the position line set large in
   the hero face, then said the same position six times under six claim
   headings across five bands. An investor wants a document with clauses, not
   a speech given six times. So it is a position statement now, on the same
   shell as /privacy, /terms and /cookies (components/doc): one sheet of
   card with a "Position statement" tab, a title block with the document's
   facts, a contents rail, six numbered clauses and an appendix, with the
   production line set into it as Figure 1 the way a figure sits in a
   research paper. The page is type, numbers and one drawing. No bands, no
   buttons, no boxes.

   THE FACTS ON THE TITLE BLOCK are only the ones the company has set.
   "Wording last revised" is the day the wording was last written (REVISED
   in components/ethical-ai/document.ts), labelled so it cannot read as
   adoption. "Adopted" and "Approved by" render only when the client supplies
   them (ADOPTED, APPROVED_BY are null until then); there is no version
   constant to print. "Applies to" names the episodes only, because the
   position text in stations.ts covers production of the episodes and
   nothing covers the activity books. The tools table has no "Where on the
   line" column until TOOL_PLACEMENT (stations.ts) holds the client's own
   sentence, and no phase number is attached to the tools anywhere on the
   page.

   THE SUB-CLAUSE NUMBERING IN CLAUSE 2. The company counts five phases and
   says production is not one of them (stations.ts: "Production is not one of
   the five"). The document keeps that count: the five phases are 2.1 to 2.5
   and carry the company's own phase number after the title; the tool station
   sits between 2.2 and 2.3 where Figure 1 puts it, marked "Tools" instead of
   a numeral, because a document that numbered it would be making it a sixth
   phase. 2.6 is the return and 2.7 is what the reviews are for.

   Every sentence here is the client's own position or already in the repo,
   except the connective sentences the plan drafts in quotes (the third
   paragraph of clause 1, the opening sentence of clause 2). Nothing is
   added: no incident, no number, no date. The real sent-back episode has
   not been supplied and is not invented here either (CONTENT-NEEDED.md).
   ========================================================================== */

/* The five phases and the tool station, in the order Figure 1 draws them.
   The numerals are the document's; the phase numbers after the titles are
   the company's own (stations.ts `index`). See the note at the top. */
function subClauses(items: { body: string; title: string; who: string }[], toolsMark: string, phaseWord: string, clause = "2") {
  let n = 0;
  return items.map((it, i) => {
    const st = STATIONS[i];
    if (st?.kind === "tool") return { ...it, kind: st.kind, n: toolsMark, suffix: "" };
    n += 1;
    return { ...it, kind: st?.kind ?? "person", n: `${clause}.${n}`, suffix: st?.index && phaseWord ? ` (${phaseWord} ${st.index})` : "" };
  });
}

const CONTENTS_IDS = ["position", "made", "tools", "never", "commitments", "review"] as const;
/* The registry section of each clause, in CONTENTS_IDS order. */
const CLAUSE_SECTIONS = ORDER.sections.slice(0, 6);
const NO_ORDER: { id: string }[] = [];

/** One question in Appendix A. The panel is the shared `DisclosurePanel`;
 *  the button is here because it is a heading, and the open state belongs
 *  to the list so that opening one answer closes the last. */
function Question({ id, q, a, open, onToggle }: { open: boolean; onToggle: () => void; q: string; id: string; a: string }) {
  return (
    <li className="hairline">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={id}
          className="flex min-h-[44px] w-full items-start justify-between gap-6 py-4 text-left"
        >
          <span className="min-w-0 font-sans text-[1.25rem] font-bold leading-snug text-ink">{q}</span>
          <span
            aria-hidden="true"
            className={`mt-1 shrink-0 text-red-deep transition-transform duration-300 ease-out motion-reduce:transition-none ${open ? "rotate-90" : ""}`}
          >
            <IconArrow size={18} />
          </span>
        </button>
      </h3>
      <DisclosurePanel id={id} open={open}>
        <p className="t-body max-w-[62ch] pb-6 text-body">{a}</p>
      </DisclosurePanel>
    </li>
  );
}

type FigureLabels = { signoff: string; figure: string; person: string; tool: string };

/** Figure 1's caption and key. Under the whole drawing below 1024px, and
 *  under the pinned drawing in clause 2 from 1024px (EpisodeSequence). */
function FigureNotes({
  labels,
  first,
  caption,
  className = "",
  inFigure = false,
}: {
  labels: FigureLabels;
  first: string;
  caption: string;
  className?: string;
  /** Inside a <figure>: the caption is its figcaption. */
  inFigure?: boolean;
}) {
  const Cap = inFigure ? "figcaption" : "p";
  const hasCaption = labels.figure || first || caption;
  const hasKey = labels.person || labels.tool || labels.signoff;
  if (!hasCaption && !hasKey) return null;
  return (
    <div className={`flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-10 ${className}`}>
      {hasCaption && (
        <Cap className="min-w-0 max-w-[72ch] text-[15px] leading-[1.6] text-body lg:flex-1">
          {labels.figure && (
            <span data-cms-block="figure.label" className="mr-2 font-mono text-[14px] uppercase tracking-[0.14em] text-red-deep">
              {labels.figure}
            </span>
          )}
          {first && <span data-cms-block="line.heading">{first}</span>}
          {first && caption ? " " : ""}
          {caption && <span data-cms-block="figure.caption">{caption}</span>}
        </Cap>
      )}
      {hasKey && (
        <ul
          className="flex min-w-0 flex-wrap gap-x-6 gap-y-2.5 font-mono text-[14px] uppercase tracking-[0.14em] text-body lg:max-w-[50%] lg:shrink-0 lg:justify-end"
          aria-label="Key to Figure 1"
        >
          {labels.person && (
            <li data-cms-block="key.person" className="flex items-center gap-2.5">
              <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full border-[1.5px] border-rule bg-raised" />
              {labels.person}
            </li>
          )}
          {labels.tool && (
            <li data-cms-block="key.tool" className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded-[3px] border-[1.5px] border-rule bg-[color-mix(in_srgb,var(--color-sage)_46%,var(--color-raised))]"
              />
              {labels.tool}
            </li>
          )}
          {labels.signoff && (
            <li data-cms-block="key.signoff" className="flex items-center gap-2.5">
              <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full bg-raised ring-2 ring-red/70" />
              {labels.signoff}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

/** Figure 1 whole, with its caption and key: clause 2 under 1024px. From
 *  1024px the figure is drawn a step at a time by EpisodeSequence instead. */
function FigureOne({
  labels,
  first,
  caption,
  className = "",
}: {
  className?: string;
  caption: string;
  labels: FigureLabels;
  first: string;
}) {
  /* On a phone the drawing is 358px wide and reads as a scratch, so the
     caption leads and carries the argument in words (plan, section 6). */
  return (
    <figure className={`flex flex-col ${className}`}>
      <ProductionFlat className="order-2 mt-5" />
      <FigureNotes labels={labels} first={first} caption={caption} className="order-1" inFigure />
    </figure>
  );
}

export default function EthicalAi() {
  const [open, setOpen] = useState<number | null>(0);
  const body = useRef<HTMLDivElement>(null);
  const active = useActiveSection(body);

  /* EDITABLE FROM THE ADMIN. Every string below is the page's own wording
     (components/ethical-ai/copy.ts) until a content_blocks row replaces it.
     Called unconditionally, the same number of times on every render. */
  const title = useBlock("ethical-ai", "title", COPY.title);
  const summary = useBlock("ethical-ai", "hero.title", COPY["hero.title"]);
  const applies = useBlock("ethical-ai", "applies.value", COPY["applies.value"]);
  const adopted = useBlock("ethical-ai", "doc.adopted", ADOPTED ?? "");
  const approvedBy = useBlock("ethical-ai", "doc.approved_by", APPROVED_BY ?? "");
  const toolsNamed = useBlock("ethical-ai", "hero.aside", COPY["hero.aside"]);
  const figureFirst = useBlock("ethical-ai", "line.heading", COPY["line.heading"]);
  const figureCaption = useBlock("ethical-ai", "figure.caption", COPY["figure.caption"]);
  const h1 = useBlock("ethical-ai", "clause.1.heading", COPY["clause.1.heading"]);
  const h2 = useBlock("ethical-ai", "clause.2.heading", COPY["clause.2.heading"]);
  const h3 = useBlock("ethical-ai", "clause.3.heading", COPY["clause.3.heading"]);
  const h4 = useBlock("ethical-ai", "clause.4.heading", COPY["clause.4.heading"]);
  const h5 = useBlock("ethical-ai", "clause.5.heading", COPY["clause.5.heading"]);
  const h6 = useBlock("ethical-ai", "clause.6.heading", COPY["clause.6.heading"]);
  const hA = useBlock("ethical-ai", "appendix.heading", COPY["appendix.heading"]);
  const positionFirst = useBlock("ethical-ai", "line.lead", COPY["line.lead"]);
  const positionSecond = useBlock("ethical-ai", "position.second", COPY["position.second"]);
  const positionThird = useBlock("ethical-ai", "position.third", COPY["position.third"]);
  const madeLead = useBlock("ethical-ai", "made.lead", COPY["made.lead"]);
  const returnBody = useBlock("ethical-ai", "return.body", COPY["return.body"]);
  const reviewsLine = useBlock("ethical-ai", "reviews.line", COPY["reviews.line"]);
  const toolsNote = useBlock("ethical-ai", "tools.note", COPY["tools.note"]);
  const commitHeading = useBlock("ethical-ai", "commit.heading", COPY["commit.heading"]);
  const commitLead = useBlock("ethical-ai", "commit.lead", COPY["commit.lead"]);
  const reviewBody = useBlock("ethical-ai", "review.body", COPY["review.body"]);
  const reviewLink = useBlock("ethical-ai", "review.link", COPY["review.link"]);

  const tabLabel = useBlock("ethical-ai", "tab.label", COPY["tab.label"]);
  const lApplies = useBlock("ethical-ai", "status.applies", COPY["status.applies"]);
  const lTools = useBlock("ethical-ai", "status.tools", COPY["status.tools"]);
  const lAdopted = useBlock("ethical-ai", "status.adopted", COPY["status.adopted"]);
  const lApproved = useBlock("ethical-ai", "status.approved", COPY["status.approved"]);
  const figureLabels = {
    figure: useBlock("ethical-ai", "figure.label", COPY["figure.label"]),
    person: useBlock("ethical-ai", "key.person", COPY["key.person"]),
    tool: useBlock("ethical-ai", "key.tool", COPY["key.tool"]),
    signoff: useBlock("ethical-ai", "key.signoff", COPY["key.signoff"]),
  };
  const returnTitle = useBlock("ethical-ai", "return.title", COPY["return.title"]);
  const reviewsTitle = useBlock("ethical-ai", "reviews.title", COPY["reviews.title"]);
  const teamLink = useBlock("ethical-ai", "team.link", COPY["team.link"]);
  const publisher = useBlock("ethical-ai", "doc.publisher", COPY["doc.publisher"]);
  const contentsSummary = useBlock("ethical-ai", "contents.summary", COPY["contents.summary"]);
  const toolsMark = useBlock("ethical-ai", "phase.tools_mark", COPY["phase.tools_mark"]);
  const phaseWord = useBlock("ethical-ai", "phase.word", COPY["phase.word"]);
  const seoTitle = useBlock("ethical-ai", "seo.title", COPY["seo.title"]) || COPY["seo.title"];
  const seoDescription = useBlock("ethical-ai", "seo.description", COPY["seo.description"]) || COPY["seo.description"];
  /* Clauses 2 to 5 can be moved in the admin (ORDER in order.ts, drawn by
     PageSections below). Each clause takes the number of the place it is
     shown in, so the document still reads 1 to 6, and its sub-clauses and
     the contents list follow. With no saved order this is 1 to 6 as written. */
  const savedOrder = useList("ethical-ai", "layout.order", NO_ORDER).map((it) => it.id);
  const shownOrder = resolveOrder(
    ORDER.sections.map((id) => ({ id, pinned: ORDER.pinned.includes(id) })),
    savedOrder,
  );
  const num = (section: string) => String(shownOrder.indexOf(section) + 1);
  const [n1, n2, n3, n4, n5, n6] = CLAUSE_SECTIONS.map(num);
  const phases = subClauses(useList("ethical-ai", "phases.items", PHASE_ITEMS), toolsMark, phaseWord, n2);
  /* The return and the reviews follow the numbered phases: 2.6 and 2.7 with
     the five phases, and still in step if the editor's list is shorter. */
  const phaseCount = phases.filter((p) => p.kind !== "tool").length;
  const hideFigure = useSectionHidden("ethical-ai", "Figure 1");
  const forItems = useList("ethical-ai", "for.items", FOR_ITEMS);
  const refusals = useList("ethical-ai", "refusals.items", REFUSAL_ITEMS);
  const commitments = useList("ethical-ai", "commitments.items", COMMITMENT_ITEMS);
  const questions = useList("ethical-ai", "questions.items", QUESTION_ITEMS);

  /* The two pull-quotes repeat the page's own words, nothing new: the first
     commitment's title beside clause 1, and the shortest opening sentence of
     the refusals beside clause 4. Both follow whatever the editor saved, and
     go when their list is hidden or empty. */
  const pullFirst = commitments[0]?.title ?? "";
  const pullNever = refusals
    .map((r) => firstSentence(r.text))
    .filter(Boolean)
    .sort((x, y) => x.length - y.length)[0] ?? "";

  /* Hidden sections: the editor's "Hide on the site" for a whole part. */
  const hideTitle = useSectionHidden("ethical-ai", "Title block");
  const hideContents = useSectionHidden("ethical-ai", "Contents list") || !contentsSummary;
  const hide1 = useSectionHidden("ethical-ai", "1 Position");
  const hide2 = useSectionHidden("ethical-ai", "2 How an episode is made");
  const hide3 = useSectionHidden("ethical-ai", "3 The tools");
  const hide4 = useSectionHidden("ethical-ai", "4 What a tool is never used for");
  const hide5 = useSectionHidden("ethical-ai", "5 Six commitments");
  const hide6 = useSectionHidden("ethical-ai", "6 Review of this position");
  const hideA = useSectionHidden("ethical-ai", "Appendix A");

  const headings = [h1, h2, h3, h4, h5, h6];
  const hidden = [hide1, hide2, hide3, hide4, hide5, hide6];
  const contents = [
    ...CONTENTS_IDS.map((id, i) => ({ id, n: num(CLAUSE_SECTIONS[i]), label: headings[i], gone: hidden[i] })).sort((a, b) => Number(a.n) - Number(b.n)),
    { id: "appendix-a", n: "A", label: hA, gone: hideA },
  ]
    .filter((c) => !c.gone && c.label)
    .map(({ id, n, label }) => ({ id, n, label }));
  const revised = longDate(REVISED);
  const showCommit6 = commitHeading || commitLead;

  return (
    <>
      <Seo title={seoTitle} description={seoDescription} path="/ethical-ai" />

      {/* ═══ THE DOCUMENT. One sheet of card, end to end, on the paper
          ground. The "Position statement" tab is a label: this is not one of
          the three legal policies, and the shelf at the foot does the
          cross-referencing. 86rem, centred, the width Figure 1 was tuned
          for. ═══ */}
      <Section pad={["close", "normal"]} className="relative isolate">
        {/* Drawings on the paper around the sheet: seen in the margins on a
            wide screen and above the tab, never under the document's text. */}
        <ArtBackdrop
          opacity={0.13}
          items={[
            { name: "fuchsia", top: "2%", left: "-3%", width: "15rem", rotate: -8 },
            { name: "daisies", top: "34%", right: "-4%", width: "17rem", drift: "fast" },
            { name: "bird-flying", top: "68%", left: "-2%", width: "14rem", drift: "up", flip: true },
          ]}
        />
        <Container width="wide">
          <div className="pt-4 sm:pt-6">
            <DocSheet tabs={[{ label: tabLabel, current: true }]} width="wide">
              {/* The page's one entrance: the sheet's contents settle in
                  order, title block, then Figure 1, then the body. The
                  clauses below do not settle one by one. */}
              <Settle className="break-words">
                {/* ── Title block: what the document is, when its wording
                    was last set, what it covers. ── */}
                {!hideTitle && (
                  <div className="relative grid gap-x-20 gap-y-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
                    {/* The pugs, small, in the air between the title and the
                        facts: a mark of whose company this is, not a subject. */}
                    <div className="absolute right-[24rem] top-2 hidden w-44 xl:block 2xl:w-52">
                      <ArtSpot page="ethical-ai" k="spot.title" art="pugs-calm" reveal tone="var(--color-muted)" opacity={0.5} className="w-full" />
                    </div>
                    <div className="min-w-0">
                      {publisher && <DocPublisher><span data-cms-block="doc.publisher">{publisher}</span></DocPublisher>}
                      {title && (
                        <h1 data-cms-block="title" className="t-h1 mt-5 text-ink xl:max-w-[16ch]">
                          {title}
                        </h1>
                      )}
                      {summary && (
                        <p data-cms-block="hero.title" className="t-lead mt-7 max-w-[56ch] text-ink">
                          {summary}
                        </p>
                      )}
                    </div>
                    {/* The document's facts. Adopted and Approved by are
                        hidden rather than shown empty; there is no Version. */}
                    <Status
                      rows={[
                        { label: REVISED_LABEL, value: revised },
                        { label: lApplies, labelKey: "status.applies", value: applies, valueKey: "applies.value" },
                        { label: lTools, labelKey: "status.tools", value: toolsNamed, valueKey: "hero.aside" },
                        { label: lAdopted, labelKey: "status.adopted", value: adopted || null, valueKey: "doc.adopted" },
                        { label: lApproved, labelKey: "status.approved", value: approvedBy || null, valueKey: "doc.approved_by" },
                      ]}
                    />
                  </div>
                )}

                {/* Figure 1 used to run across the sheet here at `lg`. It is
                    drawn in clause 2 now, a step at a time beside the steps
                    it shows (EpisodeSequence). */}

                <div className="-mx-5 sm:-mx-8">
                  <CmsSlot page="ethical-ai" k="slot.after-title" />
                </div>

                {/* ── The body: contents rail, then the clauses. ── */}
                <div className={`${hideContents ? "" : `${DOC_GRID} `}mt-7 lg:mt-10 lg:border-t-[1.5px] lg:border-rule lg:pt-10`}>
                  {!hideContents && contents.length > 0 && (
                    <DocContents items={contents} active={active} summary={contentsSummary} id="pos-contents" />
                  )}

                  {/* At `xl` the body takes a margin column on its right: drawings and
                      pull-quotes set beside the clause they belong to, so the
                      reading column never leaves half the sheet empty. Below
                      `xl` the pull-quotes and two drawings sit between clauses,
                      centred, and break the run of text instead. */}
                  <div
                    ref={body}
                    className="min-w-0 max-w-[68ch] xl:grid xl:max-w-none xl:grid-cols-[minmax(0,62ch)_minmax(0,1fr)] xl:gap-x-12 2xl:grid-cols-[minmax(0,68ch)_minmax(0,1fr)] 2xl:gap-x-14 xl:[&>*]:col-start-1"
                  >
                    <PageSections
                      page="ethical-ai"
                      sections={[
                        {
                          id: "1 Position", pinned: true,
                          node: (
                            <>
                              {/* 1 Position. */}
                              {!hide1 && (
                                <Clause id="position" n={n1} title={h1} titleKey="clause.1.heading" className="!pt-0">
                                  {positionFirst && <p data-cms-block="line.lead">{positionFirst}</p>}
                                  {positionSecond && <p data-cms-block="position.second">{positionSecond}</p>}
                                  {positionThird && <p data-cms-block="position.third">{positionThird}</p>}
                                </Clause>
                              )}
                              {!hide1 && (
                                <Margin first>
                                  <ArtSpot page="ethical-ai" k="spot.position" art="robin" reveal tone="var(--color-muted)" opacity={0.55} className="w-40 xl:w-48" />
                                  {pullFirst && !hide5 && <PullQuote className="mt-6">{pullFirst}</PullQuote>}
                                </Margin>
                              )}
                            </>
                          ),
                        },
                        {
                          id: "2 How an episode is made",
                          node: (
                            <>
                              {/* 2 How an episode is made: the head, then the steps
                                  as a sequence under Figure 1 (EpisodeSequence),
                                  then what the reviews are for. The clause's own
                                  frame, rather than Clause, because at xl it
                                  spans the margin column too (eps.css). */}
                              {!hide2 && (
                                <section id="made" aria-labelledby={h2 ? "made-h" : undefined} className="eps-clause scroll-mt-28 pt-9 sm:pt-11">
                                  <div className="eps-clause__grid">
                                    <div className="eps-clause__head grid gap-x-5 sm:grid-cols-[2rem_minmax(0,1fr)]">
                                      <p aria-hidden="true" className="tnum hidden font-mono text-[14px] leading-[2.4] text-muted sm:block">
                                        {n2}
                                      </p>
                                      <div className="min-w-0">
                                        {h2 && (
                                          <h2 id="made-h" data-cms-block="clause.2.heading" className="t-h3 font-sans font-bold tracking-[-0.01em]">
                                            <span aria-hidden="true" className="tnum mr-2 font-mono text-[14px] font-normal tracking-normal text-muted sm:hidden">
                                              {n2}
                                            </span>
                                            {h2}
                                          </h2>
                                        )}
                                        <div className={`t-body ${h2 ? "mt-4" : ""} space-y-4 text-body`}>
                                          {madeLead && <p data-cms-block="made.lead">{madeLead}</p>}
                                          {!hideFigure && (
                                            <FigureOne labels={figureLabels} first={figureFirst} caption={figureCaption} className="!mt-6 lg:hidden" />
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    <EpisodeSequence
                                      className="eps-clause__seq"
                                      steps={phases}
                                      figure={!hideFigure}
                                      notes={<FigureNotes labels={figureLabels} first={figureFirst} caption={figureCaption} />}
                                      returnStep={
                                        returnTitle || returnBody
                                          ? { n: `${n2}.${phaseCount + 1}`, title: returnTitle, body: returnBody, titleKey: "return.title", bodyKey: "return.body" }
                                          : null
                                      }
                                    />

                                    {(reviewsTitle || reviewsLine || teamLink || forItems.length > 0) && (
                                      <div className="eps-clause__rest grid gap-x-5 sm:grid-cols-[2rem_minmax(0,1fr)]">
                                        <div className="min-w-0 sm:col-start-2">
                                          <SubClause n={`${n2}.${phaseCount + 2}`} title={reviewsTitle} titleKey="reviews.title" className="mt-2">
                                            <ForTheChild />
                                            {(reviewsLine || teamLink) && (
                                              <p className="!mt-5">
                                                {reviewsLine && <span data-cms-block="reviews.line">{reviewsLine}</span>}
                                                {reviewsLine && teamLink ? " " : ""}
                                                {teamLink && (
                                                  <TextLink to="/team">
                                                    <span data-cms-block="team.link">{teamLink}</span>
                                                    <IconArrow size={15} />
                                                  </TextLink>
                                                )}
                                              </p>
                                            )}
                                          </SubClause>
                                        </div>
                                      </div>
                                    )}

                                    <div className="eps-clause__art scroll-rise">
                                      <ArtSpot page="ethical-ai" k="spot.made" art="bird-branch" reveal tone="var(--color-muted)" opacity={0.5} className="w-36 xl:w-56" />
                                    </div>
                                  </div>
                                </section>
                              )}
                              <div className="-mx-5 sm:-mx-8">
                                <CmsSlot page="ethical-ai" k="slot.after-made" />
                              </div>
                            </>
                          ),
                        },
                        {
                          id: "3 The tools",
                          node: (
                            <>
                              {/* 3 The tools. */}
                              {!hide3 && (
                                <Clause id="tools" n={n3} title={h3} titleKey="clause.3.heading">
                                  <div className="!mt-6 empty:hidden">
                                    <ToolsTable />
                                  </div>
                                  {toolsNote && (
                                    <p data-cms-block="tools.note" className="!mt-6">
                                      {toolsNote}
                                    </p>
                                  )}
                                </Clause>
                              )}
                              {!hide3 && (
                                <Margin wideOnly>
                                  <ArtSpot page="ethical-ai" k="spot.tools" art="bee" reveal tone="var(--color-muted)" opacity={0.5} className="w-40" />
                                </Margin>
                              )}
                            </>
                          ),
                        },
                        {
                          id: "4 What a tool is never used for",
                          node: (
                            <>
                              {/* 4 What a tool is never used for. */}
                              {!hide4 && (
                                <Clause id="never" n={n4} title={h4} titleKey="clause.4.heading">
                                  <div className="!mt-6 empty:hidden">
                                    <TheLineTable />
                                  </div>
                                  {refusals.length > 0 && (
                                    <ol data-cms-block="refusals.items" className="pos-refusals !mt-6">
                                      {refusals.map((d, i) => (
                                        <li key={i}>
                                          <span className="pos-n" aria-hidden="true">
                                            {n4}.{i + 1}
                                          </span>
                                          <p className="t-body text-body">{d.text}</p>
                                        </li>
                                      ))}
                                    </ol>
                                  )}
                                </Clause>
                              )}
                              {!hide4 && pullNever && (
                                <Margin>
                                  <PullQuote>{pullNever}</PullQuote>
                                  <ArtSpot page="ethical-ai" k="spot.never" art="snail" reveal tone="var(--color-muted)" opacity={0.55} className="mt-6 w-32 xl:w-40" />
                                </Margin>
                              )}
                              <div className="-mx-5 sm:-mx-8">
                                <CmsSlot page="ethical-ai" k="slot.after-never" />
                              </div>
                            </>
                          ),
                        },
                        {
                          id: "5 Six commitments",
                          node: (
                            <>
                              {/* 5 Six commitments. */}
                              {!hide5 && (
                                <Clause id="commitments" n={n5} title={h5} titleKey="clause.5.heading">
                                  {commitments.length > 0 && (
                                    <div data-cms-block="commitments.items" className="!mt-7 space-y-7">
                                      {commitments.map((l, i) => (
                                        <SubClause key={i} n={`${n5}.${i + 1}`} title={l.title}>
                                          <p>{l.body}</p>
                                        </SubClause>
                                      ))}
                                    </div>
                                  )}
                                </Clause>
                              )}
                              {!hide5 && (
                                <Margin>
                                  <ArtSpot page="ethical-ai" k="spot.commitments" art="flower" reveal tone="var(--color-muted)" opacity={0.5} className="w-28 xl:w-44" />
                                </Margin>
                              )}
                              <div className="-mx-5 sm:-mx-8">
                                <CmsSlot page="ethical-ai" k="slot.after-commitments" />
                              </div>
                            </>
                          ),
                        },
                        {
                          id: "6 Review of this position", pinned: true,
                          node: (
                            <>
                              {/* 6 Review of this position. */}
                              {!hide6 && (
                                <Clause id="review" n={n6} title={h6} titleKey="clause.6.heading">
                                  {showCommit6 && (
                                    <p>
                                      {commitHeading && <span data-cms-block="commit.heading">{commitHeading}</span>}
                                      {commitHeading && commitLead ? " " : ""}
                                      {commitLead && <span data-cms-block="commit.lead">{commitLead}</span>}
                                    </p>
                                  )}
                                  {reviewBody && <p data-cms-block="review.body">{reviewBody}</p>}
                                  {reviewLink && (
                                    <p className="!mt-6">
                                      <TextLink to="/contact">
                                        <span data-cms-block="review.link">{reviewLink}</span>
                                        <IconArrow size={15} />
                                      </TextLink>
                                    </p>
                                  )}
                                  <DocFoot title={title || COPY.title} revised={revised} />
                                </Clause>
                              )}
                              {!hide6 && (
                                <Margin wideOnly>
                                  <ArtSpot page="ethical-ai" k="spot.review" art="bird-flying" reveal flip tone="var(--color-muted)" opacity={0.5} className="w-48" />
                                </Margin>
                              )}
                            </>
                          ),
                        },
                        {
                          id: "Appendix A", pinned: true,
                          node: (
                            <>
                              {/* Appendix A. */}
                              {!hideA && (
                                <Clause id="appendix-a" n="A" title={hA} titleKey="appendix.heading" className="mt-12 border-t-[1.5px] border-rule">
                                  {questions.length > 0 && (
                                    <ul data-cms-block="questions.items" className="!mt-2 border-b-[1.5px] border-rule">
                                      {questions.map((f, i) => (
                                        <Question
                                          key={i}
                                          id={`pos-q-${i}`}
                                          q={f.q}
                                          a={f.a}
                                          open={open === i}
                                          onToggle={() => setOpen(open === i ? null : i)}
                                        />
                                      ))}
                                    </ul>
                                  )}
                                </Clause>
                              )}
                            </>
                          ),
                        },
                      ]}
                    />
                  </div>
                </div>
              </Settle>
            </DocSheet>
          </div>
        </Container>
      </Section>

      <CmsSlot page="ethical-ai" k="slot.after-document" />

      {/* ═══ THE DOCUMENTS. The shelf the legal pages share, with this one
          marked as in hand. Then the footer. ═══ */}
      <DocumentsShelf current="ethical-ai" />
    </>
  );
}
