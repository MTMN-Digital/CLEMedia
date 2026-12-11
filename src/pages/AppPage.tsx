import { BOOKS_STATEMENT, BOOKS_CREDIT } from "@/lib/books";
import { Link } from "react-router-dom";
import { NotifyForm } from "@/components/NotifyForm";
import { Seo } from "@/components/Seo";
import { StatusRows } from "@/components/app/StatusRows";
import { CmsSlot } from "@/components/CmsSlot";
import { ArtBackdrop } from "@/components/LineArt";
import { ArtSpot } from "@/components/ArtSpot";
import { PageSections } from "@/components/PageSections";
import { resolveOrder } from "@/lib/pages";
import { PupsMark } from "@/components/app/PupsMark";
import { EpisodeSlates } from "@/components/app/EpisodeSlates";
import { LearnMaterial, PAGE_CAPTIONS, COVERS_CAPTION } from "@/components/app/LearnMaterial";
import { citeShow } from "@/components/app/cite";
import { PupsPlayerWalkthrough, STAGES } from "@/components/app/PupsPlayerWalkthrough";
import { useEpisodes } from "@/lib/useEpisodes";
import { AWAY_LABEL } from "@/lib/books";
import { Button, Section, TextLink, Container } from "@/components/ui";
import { IconExternal, IconBell, IconArrow } from "@/components/icons";
import type { AppSetting } from "@/lib/types";
import { SITE, APP_LAUNCHED } from "@/lib/site";
import { useImageBlock, useSectionHidden, useList, useHiddenPages, useBlock, useSetting, useHidden } from "@/lib/content";
import { type AppFeature, WATCH_ITEMS, PLAY_ITEMS, WALLS, GAMES, LEARN_ITEMS } from "@/components/app/items";
import "@/components/app/sheet.css";

/* ============================================================================
   PupsPlayer, as a product sheet.

   The page is laid out the way a maker publishes a specification for a thing
   that is not shipping yet. The object comes first (the drawn device, which
   admits it is drawn), then the facts about it as plain ruled rows, then the
   contents by stage with the real Learn material shown at page size, then a
   "will not" list, then the notify slot, then one line and the two outward
   links. Nothing is a ground: no frame, no scrim, no band. The only pictures
   are content with captions: six felted slates, three book covers, four A4
   pages. The headline is the product's name, not a claim.

   Rebuilt 2026-10-28 against docs/SUBPAGE-PLANS-2026-10-28.md, "## app".
   The previous page opened on a scrimmed show frame with a display claim,
   stood the device on a wall band, and borrowed the team page's slip bench
   and the reviewer portraits; all of that is gone. Nothing is claimed that
   the previous page did not claim: no launch date, no store links, no price,
   no device requirements, no numbers beyond the one shared book statement.
   ========================================================================== */

/* The words Conor can change from the admin panel, keyed as the registry in
   src/lib/blocks.ts names them. Each entry is the page's own wording today;
   the page renders it unless a saved block replaces it, so an empty table
   shows exactly this. */
export const COPY: Record<string, string> = {
  "device.name": "Pawsitive Pugs & Pals",
  "device.lead":
    "The app for The Pawsitive Pugs & Pals: the episodes, the songs, puzzles and games built from each one, and the printable and offline activities underneath.",
  "status.holds": "Series one of The Pawsitive Pugs & Pals. Four episodes released, two in production.",
  "status.for": "Children aged two to six, with an adult beside them.",
  "contents.heading": "What is in it",
  "watch.footnote": "Four episodes, on the show's YouTube channel now. Nine to eleven minutes each.",
  "play.subhead": "Planned for the first release",
  "learn.away_caption": `${AWAY_LABEL}, page one: the key vocabulary for The Feather.`,
  "learn.note":
    "Made for each episode alongside the series. Which of the books ship inside the app, and which are sold on their own in the shop, will be marked here once it is confirmed.",
  "walls.heading": "What it will not do",
  "walls.lead": "A young child can find their way around it, and cannot accidentally find their way out of it.",
  "check.line":
    "Every activity in the app maps back to the early years objective behind its episode, and it is read by the same people who read the scripts before Paula gives it her final word.",
  "next.heading": "Hear when it lands",
  "next.lead": "One email when it is available. No list, no marketing, and we do not share it with anyone.",
  "next.note":
    "In development and not yet available. Everything on this page is the first release as it is planned, not as it has been tested, and we will say which is which once testing is done.",
  "close.line": "The printable books are sold on their own in the shop, and the episodes are on the show site.",
  "device.credit": "Drawn from the plan, not a screenshot.",
  "status.label_status": "Status",
  "status.label_holds": "Holds",
  "status.label_for": "For",
  "status.label_stores": "Stores",
  "status.stores_empty": "Not yet listed. Links will appear here once they are confirmed.",
  "status.label_until": "Until then",
  "until.lead": "The four released episodes are on YouTube,",
  "until.link": "listed below",
  "until.notify": "Hear when it lands",
  "check.link": "The full review sequence",
  "close.shop": "The shop",
  "close.show": "The show's own site",
  "watch.title": STAGES[0].title,
  "watch.line": STAGES[0].line,
  "play.title": STAGES[1].title,
  "play.line": STAGES[1].line,
  "learn.title": STAGES[2].title,
  "learn.line": STAGES[2].line,
  "learn.covers_caption": COVERS_CAPTION,
  "learn.books": BOOKS_STATEMENT,
  "learn.credit": BOOKS_CREDIT,
  "status.available": "Available now",
  "status.in_development": "In development",
  "next.cta": "Notify me",
  "next.done": "Thanks. We will email you once, when it is live, and not for anything else.",
  "seo.title_live": "The Pawsitive Pugs & Pals app",
  "seo.title": "The Pawsitive Pugs & Pals app, coming soon",
  "seo.description":
    "The Pawsitive Pugs & Pals® app from CLÉ Family Media holds the Watch, Play, Learn model in one place: ad-free episodes of The Pawsitive Pugs & Pals, the songs, puzzles and games built from each one, and the printable and offline activities underneath. In development.",
};

/** The launch flag and the store links. APP_LAUNCHED in src/lib/site.ts is
 *  the value the page is built with and renders first; the `app` settings
 *  row, which the admin panel writes, takes over once it arrives. Store links
 *  stay null until the client supplies them there, and a null link renders
 *  nothing: no badge placeholders. The target window is held in the same row
 *  but is NOT rendered here, on purpose: the client's review document of 22
 *  October gives a working launch target and says in the same sentence not
 *  to publish an exact date until it is confirmed. QUESTIONS.md asks whether
 *  the month may go up; the STATUS row is the line it goes into. */
const APP_DEFAULT: AppSetting = { launched: APP_LAUNCHED, target_window: null, app_store_url: null, play_store_url: null };

function storeLinks(app: AppSetting): { href: string | null; label: string }[] {
  return [
    { label: "App Store", href: app.app_store_url || null },
    { label: "Google Play", href: app.play_store_url || null },
    { label: "Web app", href: app.web_app_url || null },
  ];
}

/* An on-page anchor in the TextLink's clothes. TextLink's `href` opens a new
   tab and its `to` goes through the router, and neither is right for a link
   that only goes down this page. */
function AnchorLink({ href, children }: { children: string; href: string }) {
  return (
    <a href={href} className="link-draw inline-flex items-center gap-1.5 font-semibold text-red-deep">
      {children}
    </a>
  );
}

/* The label column of a contents row: the stage, its line, and its items. */
function StageLabel({ stage, items }: { items: AppFeature[]; stage: (typeof STAGES)[number] }) {
  return (
    <div>
      {stage.title && (
        <h3 data-cms-block={`${stage.id}.title`} className="t-h3 font-bold text-ink">
          {stage.title}
        </h3>
      )}
      {stage.line && (
        <p data-cms-block={`${stage.id}.line`} className="t-body mt-3 max-w-[62ch] text-ink">
          {stage.line}
        </p>
      )}
      {items.length > 0 && (
        <ul data-cms-block={`${stage.id}.items`} className="mt-6 max-w-[62ch]">
          {items.map((it, i) => (
            <li key={i} className="t-body mt-4 text-body first:mt-0">
              <span className="font-semibold text-ink">
                <span>{it.title}</span>.
              </span>{" "}
              <span>{it.body}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* `grid-cols-1` and not a bare `grid`: a bare grid's implicit auto column
   grows to its widest child's max-content, and the Learn row's cover
   scroller is 800px of max-content on a 350px phone. minmax(0, 1fr) holds. */
const launchedSeoKey = (launched: boolean) => (launched ? "seo.title_live" : "seo.title");

/* Drawings beside text: the show's line art in the page's muted brown. */
const ART = "var(--color-muted)";

/* The sections the editor may move (see ORDERABLE in components/app/cms.ts). */
const MOVABLE = [{ id: "What is in it" }, { id: "What it will not do" }];
const NO_ORDER: { id: string }[] = [];

const ROW = "scroll-rise grid grid-cols-1 gap-10 border-t-[1.5px] border-rule py-12 lg:py-16 xl:grid-cols-[minmax(0,0.34fr)_minmax(0,1fr)] xl:gap-16";
const LABEL = "font-mono text-[14px] uppercase leading-[1.7] tracking-[0.16em] text-body";

export default function AppPage() {
  const episodes = useEpisodes();
  const app = useSetting("app", APP_DEFAULT);
  const launched = app.launched;
  const liveLinks = storeLinks(app).filter((l): l is { href: string; label: string } => Boolean(l.href));

  const name = useBlock("app", "device.name", COPY["device.name"]);
  const lead = useBlock("app", "device.lead", COPY["device.lead"]);
  const capture = useImageBlock("app", "device.capture");
  const holds = useBlock("app", "status.holds", COPY["status.holds"]);
  const forWhom = useBlock("app", "status.for", COPY["status.for"]);
  const contentsHeading = useBlock("app", "contents.heading", COPY["contents.heading"]);
  const watchFootnote = useBlock("app", "watch.footnote", COPY["watch.footnote"]);
  const playSubhead = useBlock("app", "play.subhead", COPY["play.subhead"]);
  const awayCaption = useBlock("app", "learn.away_caption", COPY["learn.away_caption"]);
  const learnNote = useBlock("app", "learn.note", COPY["learn.note"]);
  const wallsHeading = useBlock("app", "walls.heading", COPY["walls.heading"]);
  const wallsLead = useBlock("app", "walls.lead", COPY["walls.lead"]);
  const checkLine = useBlock("app", "check.line", COPY["check.line"]);
  const nextHeading = useBlock("app", "next.heading", COPY["next.heading"]);
  const nextLead = useBlock("app", "next.lead", COPY["next.lead"]);
  const nextNote = useBlock("app", "next.note", COPY["next.note"]);
  const closeLine = useBlock("app", "close.line", COPY["close.line"]);

  const labelStatus = useBlock("app", "status.label_status", COPY["status.label_status"]);
  const labelHolds = useBlock("app", "status.label_holds", COPY["status.label_holds"]);
  const labelFor = useBlock("app", "status.label_for", COPY["status.label_for"]);
  const labelStores = useBlock("app", "status.label_stores", COPY["status.label_stores"]);
  const storesEmpty = useBlock("app", "status.stores_empty", COPY["status.stores_empty"]);
  const labelUntil = useBlock("app", "status.label_until", COPY["status.label_until"]);
  const untilLead = useBlock("app", "until.lead", COPY["until.lead"]);
  const untilLink = useBlock("app", "until.link", COPY["until.link"]);
  const untilNotify = useBlock("app", "until.notify", COPY["until.notify"]);
  const credit = useBlock("app", "device.credit", COPY["device.credit"]);
  const checkLink = useBlock("app", "check.link", COPY["check.link"]);
  const shopOff = useHiddenPages()("/shop");
  const closeShopText = useBlock("app", "close.shop", COPY["close.shop"]);
  const closeShop = shopOff ? "" : closeShopText;
  const closeShow = useBlock("app", "close.show", COPY["close.show"]);
  const watchItems = useList("app", "watch.items", WATCH_ITEMS);
  const playItems = useList("app", "play.items", PLAY_ITEMS);
  const learnItems = useList("app", "learn.items", LEARN_ITEMS);
  const games = useList("app", "play.games", GAMES);
  const walls = useList("app", "walls.items", WALLS);

  const watchTitle = useBlock("app", "watch.title", COPY["watch.title"]);
  const watchLine = useBlock("app", "watch.line", COPY["watch.line"]);
  const playTitle = useBlock("app", "play.title", COPY["play.title"]);
  const playLine = useBlock("app", "play.line", COPY["play.line"]);
  const learnTitle = useBlock("app", "learn.title", COPY["learn.title"]);
  const learnLine = useBlock("app", "learn.line", COPY["learn.line"]);
  const coversCaption = useBlock("app", "learn.covers_caption", COPY["learn.covers_caption"]);
  const booksLine = useBlock("app", "learn.books", COPY["learn.books"]);
  const booksCredit = useBlock("app", "learn.credit", COPY["learn.credit"]);
  const captions = useList("app", "learn.captions", PAGE_CAPTIONS);
  const labelAvailable = useBlock("app", "status.available", COPY["status.available"]);
  const labelInDev = useBlock("app", "status.in_development", COPY["status.in_development"]);
  const nextCta = useBlock("app", "next.cta", COPY["next.cta"]);
  const nextDone = useBlock("app", "next.done", COPY["next.done"]);
  const seoTitle = useBlock("app", launchedSeoKey(launched), launched ? COPY["seo.title_live"] : COPY["seo.title"]);
  const seoDescription = useBlock("app", "seo.description", COPY["seo.description"]);
  const captureHidden = useHidden("app", "device.capture");

  const hideTop = useSectionHidden("app", "Top of the page");
  const hideStatus = useSectionHidden("app", "Status");
  const hideContents = useSectionHidden("app", "What is in it");
  const hideWalls = useSectionHidden("app", "What it will not do");
  const hideCheck = useSectionHidden("app", "Who checks it");
  const hideNext = useSectionHidden("app", "Hear when it lands");
  const hideClose = useSectionHidden("app", "Closing");

  const stages: typeof STAGES = [
    { ...STAGES[0], title: watchTitle, line: watchLine },
    { ...STAGES[1], title: playTitle, line: playLine },
    { ...STAGES[2], title: learnTitle, line: learnLine },
  ];
  const [watch, play, learn] = stages;

  const showCheck = !hideCheck && Boolean(checkLine || checkLink);
  const showWalls = !hideWalls && Boolean(wallsHeading || wallsLead || walls.length);
  const showNotify = !hideNext && Boolean(nextHeading || nextLead || nextCta || (!launched && nextNote));
  const showClose = !hideClose && Boolean(closeLine || closeShop || closeShow);

  /* The editor may swap the contents and the walls (PageSections below). The
     notify block opens flush on a rule with no top padding, so whichever of
     the two is last on the page carries the bottom padding; in the designed
     order that is the walls, exactly as before. */
  const savedOrder = useList("app", "layout.order", NO_ORDER).map((it) => it.id);
  const movable = savedOrder.length ? resolveOrder(MOVABLE, savedOrder) : MOVABLE.map((m) => m.id);
  const lastShown = [...movable].reverse().find((id) => (id === "What is in it" ? !hideContents : showWalls || showCheck));
  const padFor = (id: string): "normal" | ["normal", "none"] => (lastShown === id ? "normal" : ["normal", "none"]);

  return (
    <>
      <Seo
        title={seoTitle || (launched ? COPY["seo.title_live"] : COPY["seo.title"])}
        description={seoDescription || COPY["seo.description"]}
        path="/app"
      />

      {/* ═══ 1. THE OPENING: the device and the sheet's title block. The mark,
          the name, the descriptor and the three stage tabs in the left column,
          vertically centred on the drawn device at the right; on a phone the
          title block, then the device, then the tabs. Under all of it the
          status rows, plain ruled, no leaders. ═══ */}
      <PageSections
        page="app"
        sections={[
          {
            id: "Top of the page",
            pinned: true,
            node: (
              <>
      {!hideTop && (
        <div className="relative isolate overflow-hidden pt-10 sm:pt-14">
          {/* Garden things drifting at the right edge, behind the empty side
              of the title block and the device, never behind the status rows. */}
          <ArtBackdrop
            items={[
              { name: "bird-flying", top: "3%", right: "4%", width: "clamp(110px, 12vw, 210px)", drift: "slow" },
              { name: "daisies", top: "38%", right: "-4%", width: "clamp(160px, 18vw, 320px)", drift: "fast", rotate: -8 },
            ]}
          />
          <Container width="wide">
            <PupsPlayerWalkthrough
              episodes={episodes}
              capture={captureHidden ? null : capture}
              stages={stages}
              lead={
                <div className="grid grid-cols-1 items-center gap-x-16 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.5fr)]">
                <div className="min-w-0">
                  <PupsMark className="h-11 w-11 text-navy lg:h-14 lg:w-14" />
                  {name && (
                    <h1 data-cms-block="device.name" className="t-h1 mt-5 max-w-[22ch] text-balance text-ink">
                      {name}
                      {/* The mark once: a name saved with its own ® or ™
                          does not get a second one. */}
                      {!/[®™]/.test(name) && <sup className="relative top-[-0.1em] ml-[0.08em] text-[0.4em] font-sans font-semibold tracking-normal">&trade;</sup>}
                    </h1>
                  )}
                  {lead && (
                    <p data-cms-block="device.lead" className="t-lead mt-6 max-w-[40ch] text-pretty text-ink lg:max-w-[62ch]">
                      {citeShow(lead, true)}
                    </p>
                  )}
                </div>
                {/* Finn and Fia sitting still, filling the half of the
                    screen the descriptor leaves empty on a desktop. */}
                <div className="hidden w-full max-w-[440px] justify-self-center xl:block">
                  <ArtSpot page="app" k="spot.opening" art="pugs-calm" reveal tone={ART} opacity={0.6} className="w-full" />
                </div>
                </div>
              }
              credit={
                capture || !credit ? null : (
                  <p data-cms-block="device.credit" className="mt-6 text-right font-mono text-[13px] leading-[1.6] tracking-[0.02em] text-body">
                    {credit}
                  </p>
                )
              }
              after={
                hideStatus ? null : (
                  <StatusRows
                    rows={[
                      {
                        labelKey: "status.label_status",
                        label: labelStatus,
                        valueKey: launched ? "status.available" : "status.in_development",
                        value: launched ? labelAvailable : labelInDev,
                      },
                      { labelKey: "status.label_holds", label: labelHolds, valueKey: "status.holds", value: citeShow(holds) },
                      { labelKey: "status.label_for", label: labelFor, valueKey: "status.for", value: forWhom },
                      {
                        labelKey: "status.label_stores",
                        label: labelStores,
                        valueKey: liveLinks.length > 0 ? undefined : "status.stores_empty",
                        value:
                          liveLinks.length > 0 ? (
                            <span className="flex flex-wrap gap-3">
                              {liveLinks.map((l) => (
                                <Button key={l.label} href={l.href}>
                                  {l.label}
                                  <IconExternal size={15} />
                                </Button>
                              ))}
                            </span>
                          ) : (
                            storesEmpty
                          ),
                      },
                      {
                        labelKey: "status.label_until",
                        label: labelUntil,
                        value:
                          untilLead || untilLink || (!launched && untilNotify) ? (
                            <>
                              {untilLead && <span data-cms-block="until.lead">{untilLead}</span>}
                              {untilLink && (
                                <>
                                  {untilLead && " "}
                                  <span data-cms-block="until.link">
                                    <AnchorLink href="#released">{untilLink}</AnchorLink>
                                  </span>
                                </>
                              )}
                              {!launched && untilNotify && (
                                <>
                                  {(untilLead || untilLink) && " "}
                                  {(untilLead || untilLink) && <>&middot; </>}
                                  <span data-cms-block="until.notify">
                                    <AnchorLink href="#notify">{untilNotify}</AnchorLink>
                                  </span>
                                </>
                              )}
                            </>
                          ) : null,
                      },
                    ]}
                  />
                )
              }
            />
          </Container>
        </div>
      )}

      <CmsSlot page="app" k="slot.after-top" />
              </>
            ),
          },
          {
            id: "What is in it",
            node: (
              <>

      {/* ═══ 2. WHAT IS IN IT. The contents list by stage, three rows of one
          table, each opened by a rule: the stage and its commitments in the
          label column, the real material beside it. ═══ */}
      {!hideContents && (
        <Section labelledBy="contents-h" pad={padFor("What is in it")} className="relative isolate overflow-hidden">
          <ArtBackdrop
            items={[
              { name: "bee", top: "1%", left: "6%", width: "clamp(70px, 8vw, 140px)", drift: "fast", rotate: -12 },
              { name: "flowers", top: "0%", right: "5%", width: "clamp(120px, 14vw, 240px)", drift: "slow" },
            ]}
          />
          <Container width="wide">
            {/* The section's one-line title, centred over the table it opens. */}
            {contentsHeading && (
              <h2 id="contents-h" data-cms-block="contents.heading" className="scroll-rise t-h2 mx-auto max-w-[20ch] text-balance text-center">
                {contentsHeading}
              </h2>
            )}

            <div className={`${contentsHeading ? "mt-10 sm:mt-12 " : ""}border-b-[1.5px] border-rule`}>
              <div className={ROW}>
                <StageLabel stage={watch} items={watchItems} />
                <div>
                  <EpisodeSlates episodes={episodes} id="released" />
                  {watchFootnote && (
                    <p data-cms-block="watch.footnote" className="t-sm mt-7 text-body">
                      {watchFootnote}
                    </p>
                  )}
                </div>
              </div>

              <div className={ROW}>
                <StageLabel stage={play} items={playItems} />
                <div>
                  {playSubhead && (
                    <p data-cms-block="play.subhead" className="t-sm text-body">
                      {playSubhead}
                    </p>
                  )}
                  {games.length > 0 && (
                    <ul
                      data-cms-block="play.games"
                      className={`${playSubhead ? "mt-3 " : ""}grid grid-cols-1 border-b-[1.5px] border-rule sm:grid-cols-2 sm:gap-x-16`}
                    >
                      {games.map((g, i) => (
                        <li key={i} className="min-w-0 border-t-[1.5px] border-rule py-3 font-mono text-[14px] uppercase leading-[1.7] tracking-[0.14em] text-ink [overflow-wrap:anywhere]">
                          {g.name}
                        </li>
                      ))}
                    </ul>
                  )}
                  {/* The games list is short beside a long stage text: a frog
                      mid-leap fills the space under it instead of bare paper. */}
                  <div className="mt-10 flex justify-center xl:mt-16">
                    <ArtSpot page="app" k="spot.games" art="frog-leap" reveal tone={ART} opacity={0.55} className="w-40 sm:w-56 xl:w-72" />
                  </div>
                </div>
              </div>

              <div className={ROW}>
                <StageLabel stage={learn} items={learnItems} />
                <LearnMaterial awayCaption={awayCaption} note={learnNote} coversCaption={coversCaption} captions={captions} booksLine={booksLine} booksCredit={booksCredit} />
              </div>
            </div>
          </Container>
        </Section>
      )}

      <CmsSlot page="app" k="slot.after-contents" />
              </>
            ),
          },
          {
            id: "What it will not do",
            node: (
              <>

      {/* ═══ 3. WHAT IT WILL NOT DO, and 4. WHO CHECKS IT in one sentence. ═══ */}
      {(showWalls || showCheck) && (
        <Section labelledBy="walls-h" pad={padFor("What it will not do")} className="relative isolate overflow-hidden">
          {/* A snail and a hedgehog either side of the centred title: the
              slow, small creatures of the garden, for a page about a calm app. */}
          <ArtBackdrop
            items={[
              { name: "snail", top: "4%", left: "2%", width: "clamp(110px, 13vw, 230px)", drift: "slow" },
              { name: "hedgehog", top: "2%", right: "2%", width: "clamp(120px, 15vw, 260px)", drift: "fast", flip: true },
            ]}
          />
          <Container width="wide">
            {showWalls && (
              <>
                {(wallsHeading || wallsLead) && (
                  <div className="scroll-rise mx-auto max-w-[44rem] text-center">
                    {wallsHeading && (
                      <h2 id="walls-h" data-cms-block="walls.heading" className="t-h2 mx-auto max-w-[20ch] text-balance">
                        {wallsHeading}
                      </h2>
                    )}
                    {wallsLead && (
                      <p data-cms-block="walls.lead" className="t-lead mx-auto mt-6 max-w-[44ch] text-pretty text-ink">
                        {wallsLead}
                      </p>
                    )}
                  </div>
                )}
                {walls.length > 0 && (
                  <dl data-cms-block="walls.items" className="scroll-rise mt-10 grid grid-cols-1 border-b-[1.5px] border-rule lg:grid-cols-2 lg:gap-x-16">
                    {walls.map((w, i) => (
                      <div key={i} className="grid grid-cols-1 gap-x-6 gap-y-1 border-t-[1.5px] border-rule py-4 sm:grid-cols-[10rem_minmax(0,1fr)]">
                        <dt className={LABEL}>{w.label}</dt>
                        <dd className="t-body min-w-0 text-ink [overflow-wrap:anywhere]">{w.line}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </>
            )}

            {/* Who checks it: the sentence beside a drawing of the pugs with
                the feather, centred under the table rather than hugging the
                left edge with the right half empty. */}
            {showCheck && (
              <div
                className={`scroll-rise mx-auto grid max-w-[60rem] grid-cols-1 items-center gap-x-14 gap-y-6 sm:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)] ${
                  showWalls ? "mt-14 lg:mt-20" : ""
                }`}
              >
                <ArtSpot page="app" k="spot.check" art="pugs-feather" reveal tone={ART} opacity={0.6} className="w-48 justify-self-center sm:w-full sm:max-w-[300px]" />
                <div className="min-w-0">
                  {checkLine && (
                    <p data-cms-block="check.line" className="t-body max-w-[56ch] text-body">
                      {checkLine}
                    </p>
                  )}
                  {checkLink && (
                    <p className={checkLine ? "mt-4" : ""}>
                      <TextLink to="/ethical-ai">
                        <span data-cms-block="check.link">{checkLink}</span>
                        <IconArrow size={15} />
                      </TextLink>
                    </p>
                  )}
                </div>
              </div>
            )}
          </Container>
        </Section>
      )}

      <CmsSlot page="app" k="slot.after-walls" />
              </>
            ),
          },
          {
            id: "Hear when it lands",
            pinned: true,
            node: (
              <>

      {/* ═══ 5. HEAR WHEN IT LANDS, and 6. CLOSING. ═══ */}
      {(showNotify || showClose) && (
        <Section labelledBy="next-h" pad={["none", "normal"]}>
          <Container width="wide">
            {showNotify && (
              <div id="notify" className="sheet-notify scroll-rise grid gap-12 border-t-[1.5px] border-rule pt-12 scroll-mt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-20 lg:pt-16">
                <div>
                  {nextHeading && (
                    <h2 id="next-h" data-cms-block="next.heading" className="t-h2 max-w-[16ch]">
                      {nextHeading}
                    </h2>
                  )}
                  {nextLead && (
                    <p data-cms-block="next.lead" className="t-body mt-4 max-w-[44ch] text-ink">
                      {nextLead}
                    </p>
                  )}
                  {nextCta && (
                    <div data-cms-block="next.cta">
                      <NotifyForm cta={nextCta} icon={<IconBell size={16} />} done={nextDone || COPY["next.done"]} />
                    </div>
                  )}
                </div>
                {!launched && nextNote && (
                  <p data-cms-block="next.note" className="t-body max-w-[44ch] text-body lg:pt-3">
                    {nextNote}
                  </p>
                )}
              </div>
            )}

            {showClose && (
              <div className={`${showNotify ? "mt-16 lg:mt-20 " : ""}scroll-rise border-t-[1.5px] border-rule pt-10 text-center lg:pt-12`}>
                {closeLine && (
                  <p data-cms-block="close.line" className="t-lead mx-auto max-w-[48ch] text-balance text-ink">
                    {closeLine}
                  </p>
                )}
                {(closeShop || closeShow) && (
                  <p className="mt-4 flex flex-wrap justify-center gap-x-8 gap-y-2">
                    {closeShop && (
                      <Link to="/shop" className="link-draw inline-flex items-center gap-1.5 text-[15px] font-semibold text-red-deep">
                        <span data-cms-block="close.shop">{closeShop}</span>
                        <IconArrow size={15} />
                      </Link>
                    )}
                    {closeShow && (
                      <TextLink href={SITE.showUrl}>
                        <span data-cms-block="close.show">{closeShow}</span>
                        <IconExternal size={14} />
                      </TextLink>
                    )}
                  </p>
                )}
              </div>
            )}
          </Container>
        </Section>
      )}
              </>
            ),
          },
        ]}
      />
    </>
  );
}
