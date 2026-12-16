import { useRef, type MouseEvent, useState, type ReactNode } from "react";
import { NotifyForm } from "@/components/NotifyForm";
import { Seo } from "@/components/Seo";
import { StatusRows } from "@/components/app/StatusRows";
import { CmsSlot } from "@/components/CmsSlot";
import { ArtSpot } from "@/components/ArtSpot";
import { PageSections } from "@/components/PageSections";
import { PupsMark } from "@/components/app/PupsMark";
import { EpisodeSlates } from "@/components/app/EpisodeSlates";
import { LearnMaterial, PAGE_CAPTIONS, COVERS_CAPTION } from "@/components/app/LearnMaterial";
import { citeShow } from "@/components/app/cite";
import { PupsPlayerWalkthrough, STAGES } from "@/components/app/PupsPlayerWalkthrough";
import { useEpisodes } from "@/lib/useEpisodes";
import { BOOKS_STATEMENT, BOOKS_CREDIT, AWAY_LABEL } from "@/lib/books";
import { Button, Section, TextLink, Container } from "@/components/ui";
import { IconLearn, IconParents, IconExternal, IconArrow, IconBell, IconPlay, IconWatch } from "@/components/icons";
import type { AppSetting } from "@/lib/types";
import { SITE, APP_LAUNCHED } from "@/lib/site";
import { useSectionHidden, useBlock, useHidden, splitParagraphs, useSetting, useHiddenPages, useList, useImageBlock } from "@/lib/content";
import { type AppFeature, WATCH_ITEMS, PLAY_ITEMS, WALLS, GAMES, LEARN_ITEMS } from "@/components/app/items";
import "@/components/app/sheet.css";

/* The registry reads these defaults for the App page editor. */
export const COPY: Record<string, string> = {
  "device.name": "Pawsitive Pugs & Pals",
  "device.lead":
    "The app for The Pawsitive Pugs & Pals: the episodes, the songs, puzzles and games built from each one, and the printable and offline activities underneath.",
  "status.holds": "Episodes of The Pawsitive Pugs & Pals and the activities built around them.",
  "status.for": "Children aged two to six, with an adult beside them.",
  "contents.heading": "What is in it",
  "watch.footnote": "Released episodes are also available on the show's YouTube channel.",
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
  "until.lead": "Released episodes are on YouTube.",
  "until.link": "See the episodes below",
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
    "The Pawsitive Pugs & Pals® app from CLÉ Family Media holds the Watch, Play, Learn model in one place: ad-free episodes of The Pawsitive Pugs & Pals, the songs, puzzles and games built from each one, and the printable and offline activities underneath.",
};

const APP_DEFAULT: AppSetting = { launched: APP_LAUNCHED, target_window: null, app_store_url: null, play_store_url: null };
const ART = "var(--color-muted)";
const APP_VIDEO = "/video/pawsitive-pugs-app.mp4";
const APP_POSTER = "/video/pawsitive-pugs-app-poster.webp";
const NO_EDITORIAL: Record<string, string>[] = [];

function OpeningEditorial() {
  const key = "slot.after-top";
  const items = useList("app", key, NO_EDITORIAL);
  const [image] = items;
  const guideHidden = useHidden("app", "spot.opening");
  const guide = !guideHidden && (
    <ArtSpot page="app" k="spot.opening" art="pugs-calm" ratio={1600 / 1131} sizes="(min-width: 1024px) 505px, 90vw" tone={ART} opacity={0.7} className="block w-full" />
  );

  if (items.length !== 1 || image.type !== "image" || !image.image) {
    return (
      <div className="sheet-slot">
        <CmsSlot page="app" k={key} />
        {guide && <Section pad="close"><Container width="text">{guide}</Container></Section>}
      </div>
    );
  }

  const hasCopy = Boolean(image.heading || image.body);
  return (
    <Section className="sheet-editorial" pad="close" labelledBy={image.heading ? "app-editorial-h" : undefined}>
      <Container width="wide" className={`sheet-measure${guide || hasCopy ? " sheet-two-col" : ""}`}>
        {hasCopy && (
          <div className={`sheet-editorial-copy${guide ? " col-span-full" : ""}`} data-cms-block={key}>
            {image.heading && <h2 id="app-editorial-h" className="t-h3 text-ink">{image.heading}</h2>}
            {splitParagraphs(image.body ?? "").map((paragraph, i) => <p className="t-body" key={i}>{paragraph}</p>)}
          </div>
        )}
        <CmsSlot page="app" k={key} />
        {guide}
      </Container>
    </Section>
  );
}

function AppHero({ intro, primaryAction }: { primaryAction?: ReactNode; intro: ReactNode }) {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  function playPreview(event: MouseEvent<HTMLAnchorElement>) {
    const player = video.current;
    if (!player || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || failed) return;
    event.preventDefault();
    // Load and play inside the click so mobile browsers can start it with sound.
    if (!player.hasAttribute("src")) player.src = APP_VIDEO;
    setStarted(true);
    void player.play().catch(() => {
      // Native controls are available once the source has been assigned.
    });
    player.focus({ preventScroll: true });
    player.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  return (
    <div className="sheet-hero">
      <div className="sheet-intro">
        {intro}
        <div className="sheet-actions">
          {primaryAction}
          <a href={APP_VIDEO} aria-controls="app-preview-video" onClick={playPreview}
            className={primaryAction ? "sheet-preview-link" : "btn btn-primary"}>
            <IconWatch size={17} /> Watch the app preview
          </a>
        </div>
      </div>
      <figure id="app-preview" className="sheet-film sheet-anchor">
        <div className="sheet-film-frame">
          <video id="app-preview-video" ref={video} aria-label="Pawsitive Pugs & Pals app preview"
            aria-describedby="app-promo-description" className="sheet-anchor" tabIndex={started ? 0 : -1}
            poster={APP_POSTER} controls={started} playsInline preload="none" width={576} height={1024}
            onError={() => setFailed(true)} />
          {!started && (
            <a href={APP_VIDEO} onClick={playPreview} className="sheet-film-play">
              <IconWatch size={19} /> Play preview
            </a>
          )}
        </div>
        <figcaption className="t-sm sheet-film-caption">
          {failed ? (
            <TextLink href={APP_VIDEO}>Open video file<IconExternal size={14} /></TextLink>
          ) : "App preview, 20 seconds"}
        </figcaption>
        <p id="app-promo-description" className="sr-only">
          A walkthrough set to music. The app shows ad-free episodes, audio stories for bedtime, and gentle games
          like jigsaws without timers or scores. The final screen points to app.clefamilymedia.com.
        </p>
      </figure>
    </div>
  );
}

function FeatureNotes({ block, items }: { items: AppFeature[]; block: string }) {
  return (
    <ul data-cms-block={block} className="sheet-notes">
      {items.map(({ title, body }, i) => (
        <li key={i}>
          {title && <h3 className="sheet-note-title">{title}</h3>}
          {splitParagraphs(body ?? "").map((part, j) => <p key={j} className="t-body">{part}</p>)}
        </li>
      ))}
    </ul>
  );
}

function StageText({ stage, heading, headingBlock, id }: {
  heading: string;
  headingBlock: string;
  id: string;
  stage: (typeof STAGES)[number];
}) {
  return (
    <>
      {heading && <h2 id={id} data-cms-block={headingBlock} className="t-h2 text-balance text-ink">{heading}</h2>}
      {stage.line && <p data-cms-block={`${stage.id}.line`} className="t-lead sheet-stage-lead">{stage.line}</p>}
    </>
  );
}

export default function AppPage() {
  const episodes = useEpisodes();
  const app = useSetting("app", APP_DEFAULT);
  const { launched } = app;
  const links = [
    { label: "Web app", href: app.web_app_url?.trim() },
    { label: "App Store", href: app.app_store_url?.trim() },
    { label: "Google Play", href: app.play_store_url?.trim() },
  ].filter((link): link is { href: string; label: string } => Boolean(link.href));

  const shopOff = useHiddenPages()("/shop");
  const hideTop = useSectionHidden("app", "Top of the page");
  const hideStatus = useSectionHidden("app", "Status");
  const hideContents = useSectionHidden("app", "What is in it");
  const hideWalls = useSectionHidden("app", "What it will not do");
  const hideCheck = useSectionHidden("app", "Who checks it");
  const hideNext = useSectionHidden("app", "Hear when it lands");
  const hideClose = useSectionHidden("app", "Closing");

  const name = useBlock("app", "device.name", COPY["device.name"]);
  const lead = useBlock("app", "device.lead", COPY["device.lead"]);
  const capture = useImageBlock("app", "device.capture");
  const captureHidden = useHidden("app", "device.capture");
  const credit = useBlock("app", "device.credit", COPY["device.credit"]);
  const labelStatus = useBlock("app", "status.label_status", COPY["status.label_status"]);
  const labelAvailable = useBlock("app", "status.available", COPY["status.available"]);
  const labelInDev = useBlock("app", "status.in_development", COPY["status.in_development"]);
  const labelHolds = useBlock("app", "status.label_holds", COPY["status.label_holds"]);
  const holds = useBlock("app", "status.holds", COPY["status.holds"]);
  const labelFor = useBlock("app", "status.label_for", COPY["status.label_for"]);
  const forWhom = useBlock("app", "status.for", COPY["status.for"]);
  const labelStores = useBlock("app", "status.label_stores", COPY["status.label_stores"]);
  const storesEmpty = useBlock("app", "status.stores_empty", COPY["status.stores_empty"]);
  const labelUntil = useBlock("app", "status.label_until", COPY["status.label_until"]);
  const untilLead = useBlock("app", "until.lead", launched ? "" : COPY["until.lead"]);
  const untilLink = useBlock("app", "until.link", launched ? "" : COPY["until.link"]);
  const untilNotify = useBlock("app", "until.notify", COPY["until.notify"]);

  const contentsHeading = useBlock("app", "contents.heading", COPY["contents.heading"]);
  const watchFootnote = useBlock("app", "watch.footnote", COPY["watch.footnote"]);
  const watchTitle = useBlock("app", "watch.title", COPY["watch.title"]);
  const watchLine = useBlock("app", "watch.line", COPY["watch.line"]);
  const watchItems = useList("app", "watch.items", WATCH_ITEMS);
  const playTitle = useBlock("app", "play.title", COPY["play.title"]);
  const playLine = useBlock("app", "play.line", COPY["play.line"]);
  const playItems = useList("app", "play.items", PLAY_ITEMS);
  const playSubhead = useBlock("app", "play.subhead", launched ? "Games and activities" : COPY["play.subhead"]);
  const games = useList("app", "play.games", GAMES);
  const gameArt = useImageBlock("app", "spot.games");
  const learnTitle = useBlock("app", "learn.title", COPY["learn.title"]);
  const learnLine = useBlock("app", "learn.line", COPY["learn.line"]);
  const learnItems = useList("app", "learn.items", LEARN_ITEMS);
  const awayCaption = useBlock("app", "learn.away_caption", COPY["learn.away_caption"]);
  const learnNote = useBlock("app", "learn.note", COPY["learn.note"]);
  const coversCaption = useBlock("app", "learn.covers_caption", COPY["learn.covers_caption"]);
  const booksLine = useBlock("app", "learn.books", COPY["learn.books"]);
  const booksCredit = useBlock("app", "learn.credit", COPY["learn.credit"]);
  const captions = useList("app", "learn.captions", PAGE_CAPTIONS);

  const wallsHeading = useBlock("app", "walls.heading", COPY["walls.heading"]);
  const wallsLead = useBlock("app", "walls.lead", COPY["walls.lead"]);
  const walls = useList("app", "walls.items", WALLS);
  const checkLine = useBlock("app", "check.line", COPY["check.line"]);
  const checkLink = useBlock("app", "check.link", COPY["check.link"]);
  const checkArtHidden = useHidden("app", "spot.check");
  const nextHeading = useBlock("app", "next.heading", launched ? "" : COPY["next.heading"]);
  const nextLead = useBlock("app", "next.lead", launched ? "" : COPY["next.lead"]);
  const nextNote = useBlock("app", "next.note", COPY["next.note"]);
  const nextCta = useBlock("app", "next.cta", launched ? "" : COPY["next.cta"]);
  const nextDone = useBlock("app", "next.done", COPY["next.done"]);
  const closeLine = useBlock("app", "close.line", shopOff ? "" : COPY["close.line"]);
  const closeShopText = useBlock("app", "close.shop", COPY["close.shop"]);
  const closeShow = useBlock("app", "close.show", COPY["close.show"]);
  const seoKey = launched ? "seo.title_live" : "seo.title";
  const seoTitle = useBlock("app", seoKey, COPY[seoKey]);
  const defaultSeoDescription = `${COPY["seo.description"]}${launched ? "" : " In development."}`;
  const seoDescription = useBlock("app", "seo.description", defaultSeoDescription);

  const [intro, ...about] = splitParagraphs(lead);
  const stages: typeof STAGES = [
    { ...STAGES[0], title: watchTitle, line: watchLine },
    { ...STAGES[1], title: playTitle, line: playLine },
    { ...STAGES[2], title: learnTitle, line: learnLine },
  ];
  const [watch, play, learn] = stages;
  const hasCustomWatchHeading = Boolean(contentsHeading && contentsHeading !== COPY["contents.heading"]);
  const watchHeading = hasCustomWatchHeading ? contentsHeading : watchTitle;
  const gameNames = [...new Set(games.map((game) => game.name?.trim()).filter(Boolean))];
  const releaseLink = hideContents ? "" : untilLink;
  const showWalls = !hideWalls && Boolean(wallsHeading || wallsLead || walls.length);
  const showCheck = !hideCheck && Boolean(checkLine || checkLink);
  const showNextNote = !launched && Boolean(nextNote);
  const store = launched && !hideStatus ? links[0] : undefined;
  const storeLabel = store?.label === "Web app" ? "Open the web app" : store?.label;
  const showNext = !hideNext && Boolean(nextHeading || nextLead || nextCta || showNextNote || store);
  const notifyLink = !launched && showNext ? untilNotify : "";
  const closeShop = shopOff ? "" : closeShopText;
  const showClose = !hideClose && Boolean(closeLine || closeShop || closeShow);
  const showAbout = Boolean(about.length || !hideStatus);
  const availability = launched ? labelAvailable : labelInDev;

  const walkthrough = !hideTop && (
    <Section pad="tight" labelledBy="app-walkthrough-h" className="sheet-walkthrough">
      <div id="app-walkthrough" className="sheet-anchor">
        <Container width="wide" className="sheet-measure">
          <h2 id="app-walkthrough-h" className="t-h2 text-ink">Interactive walkthrough</h2>
          <PupsPlayerWalkthrough
            episodes={episodes}
            capture={captureHidden ? null : capture}
            stages={stages}
            credit={(!capture || captureHidden) && credit ? <p data-cms-block="device.credit" className="t-sm text-body">{credit}</p> : null}
          />
        </Container>
      </div>
    </Section>
  );

  return (
    <div className="sheet-app">
      <Seo
        title={seoTitle || COPY[seoKey]}
        description={seoDescription || defaultSeoDescription}
        path="/app"
        jsonLd={
          launched && links.length
            ? {
                "@context": "https://schema.org",
                "@type": "MobileApplication",
                name: "The Pawsitive Pugs & Pals app",
                operatingSystem: [app.play_store_url && "Android", app.app_store_url && "iOS", app.web_app_url && "Web"].filter(Boolean).join(", "),
                applicationCategory: "EducationalApplication",
                audience: { "@type": "PeopleAudience", suggestedMinAge: 2, suggestedMaxAge: 6 },
                url: `${SITE.url}/app`,
                sameAs: links.map((l) => l.href),
                publisher: { "@id": `${SITE.url}/#organization` },
              }
            : undefined
        }
      />
      <PageSections page="app" sections={[
        {
          id: "Top of the page",
          pinned: true,
          node: (
            <>
              {!hideTop && (
                <Section as="div" pad="none" className="sheet-opening">
                  <Container width="wide" className="sheet-measure">
                    <AppHero
                      primaryAction={store && <Button href={store.href}>{storeLabel}<IconExternal size={15} /></Button>}
                      intro={<>
                        <PupsMark className="h-11 w-11 text-navy sm:h-14 sm:w-14" />
                        {name && (
                          <h1 data-cms-block="device.name" className="t-h1 text-balance text-ink">
                            {name}
                            {!/[®™]/.test(name) && <sup className="relative top-[-0.1em] ml-[0.08em] text-[0.4em] font-sans font-semibold tracking-normal">&trade;</sup>}
                          </h1>
                        )}
                        {intro && <p data-cms-block="device.lead" className="t-lead sheet-hero-lead">{citeShow(intro, true)}</p>}
                      </>}
                    />

                    <nav className="sheet-jump" aria-label="On this page">
                      {!hideContents && (
                        <>
                          <a href="#watch"><IconWatch size={19} />Watch</a>
                          <a href="#play"><IconPlay size={19} />Play</a>
                          <a href="#learn"><IconLearn size={19} />Learn</a>
                        </>
                      )}
                      {(showWalls || showCheck) && <a href="#grown-ups"><IconParents size={19} />For grown-ups</a>}
                      <a href="#app-walkthrough"><IconWatch size={19} />Walkthrough</a>
                    </nav>

                    <div className="sheet-opening-details">
                      {!hideStatus && (availability || forWhom) && (
                        <dl className="sheet-key-facts">
                          {availability && (
                            <div>
                              <dt data-cms-block="status.label_status">{labelStatus}</dt>
                              <dd data-cms-block={launched ? "status.available" : "status.in_development"}>{availability}</dd>
                            </div>
                          )}
                          {forWhom && (
                            <div>
                              <dt data-cms-block="status.label_for">{labelFor}</dt>
                              <dd data-cms-block="status.for">{forWhom}</dd>
                            </div>
                          )}
                        </dl>
                      )}
                      {showAbout && (
                        <div className={about.length && !hideStatus ? "sheet-about sheet-two-col" : "sheet-about"}>
                          {about.length > 0 && (
                            <div className="sheet-about-copy" data-cms-block="device.lead">
                              {about.map((paragraph, i) => <p className="t-body" key={i}>{citeShow(paragraph)}</p>)}
                            </div>
                          )}
                          {!hideStatus && (
                            <StatusRows rows={[
                              { labelKey: "status.label_holds", label: labelHolds, valueKey: "status.holds", value: citeShow(holds) },
                              {
                                labelKey: "status.label_stores", label: labelStores, valueKey: links.length ? undefined : "status.stores_empty",
                                value: links.length ? (
                                  <span className="flex flex-wrap gap-x-4 gap-y-1 [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center">
                                    {links.map(({ label, href }) => <TextLink key={label} href={href}>{label}<IconExternal size={14} /></TextLink>)}
                                  </span>
                                ) : storesEmpty,
                              },
                              {
                                labelKey: "status.label_until", label: labelUntil,
                                value: untilLead || releaseLink || notifyLink ? (
                                  <span className="space-y-1">
                                    {untilLead && <span className="block" data-cms-block="until.lead">{untilLead}</span>}
                                    {releaseLink && <a data-cms-block="until.link" className="sheet-text-link" href="#released">{releaseLink}</a>}
                                    {notifyLink && <a data-cms-block="until.notify" className="sheet-text-link" href="#notify">{notifyLink}</a>}
                                  </span>
                                ) : null,
                              },
                            ]} />
                          )}
                        </div>
                      )}
                    </div>
                  </Container>
                </Section>
              )}
              <OpeningEditorial />
              {hideContents && walkthrough}
            </>
          ),
        },
        {
          id: "What is in it",
          node: (
            <>
              {!hideContents && (
                <>
                  <Section pad="tight" labelledBy={watchHeading ? "watch-h" : undefined} className="sheet-stage">
                    <div id="watch" className="sheet-anchor">
                      <Container width="wide" className="sheet-measure sheet-watch">
                        <div className="sheet-stage-copy">
                          <StageText stage={watch} heading={watchHeading} headingBlock={hasCustomWatchHeading ? "contents.heading" : "watch.title"} id="watch-h" />
                          {!hasCustomWatchHeading && contentsHeading && <span data-cms-block="contents.heading" className="sr-only">{contentsHeading}</span>}
                        </div>
                        <div className="sheet-watch-episodes min-w-0">
                          <EpisodeSlates episodes={episodes} id="released" />
                          {watchFootnote && <p data-cms-block="watch.footnote" className="t-sm mt-6 text-body">{watchFootnote}</p>}
                        </div>
                        {watchItems.length > 0 && <FeatureNotes block="watch.items" items={watchItems} />}
                      </Container>
                    </div>
                  </Section>

                  <Section pad="tight" labelledBy={playTitle ? "play-h" : undefined} className="sheet-stage sheet-play">
                    <div id="play" className="sheet-anchor">
                      <Container width="wide" className="sheet-measure sheet-two-col sheet-play-content">
                        <div className="sheet-stage-copy">
                          <StageText stage={play} heading={playTitle} headingBlock="play.title" id="play-h" />
                        </div>
                        {(playSubhead || gameNames.length > 0) && (
                          <div className="sheet-games">
                            {playSubhead && <h3 data-cms-block="play.subhead" className="t-h3 text-ink">{playSubhead}</h3>}
                            {gameNames.length > 0 && (
                              <ul data-cms-block="play.games" className="sheet-games-list">
                                {gameNames.map((game) => <li key={game}>{game}</li>)}
                              </ul>
                            )}
                            <ArtSpot page="app" k="spot.games" art="frog-leap" tone={ART} opacity={0.65} className={gameArt ? "sheet-game-photo" : "sheet-game-art"} />
                          </div>
                        )}
                        {playItems.length > 0 && <FeatureNotes block="play.items" items={playItems} />}
                      </Container>
                    </div>
                  </Section>

                  {walkthrough}

                  <Section pad="tight" labelledBy={learnTitle ? "learn-h" : undefined} className="sheet-stage">
                    <div id="learn" className="sheet-anchor">
                      <Container width="wide" className="sheet-measure">
                        <div className="sheet-learn">
                          <div className="sheet-stage-copy">
                            <StageText stage={learn} heading={learnTitle} headingBlock="learn.title" id="learn-h" />
                          </div>
                        </div>
                        {learnItems.length > 0 && <FeatureNotes block="learn.items" items={learnItems} />}
                        <LearnMaterial awayCaption={awayCaption} note={learnNote} coversCaption={coversCaption} captions={captions} booksLine={booksLine} booksCredit={booksCredit} />
                      </Container>
                    </div>
                  </Section>
                </>
              )}
              <div className="sheet-slot"><CmsSlot page="app" k="slot.after-contents" /></div>
            </>
          ),
        },
        {
          id: "What it will not do",
          node: (
            <>
              {(showWalls || showCheck) && (
                <Section pad="tight" className="sheet-trust" labelledBy={showWalls && wallsHeading ? "walls-h" : undefined}>
                  <div id="grown-ups" className="sheet-anchor">
                    <Container width="wide" className="sheet-measure">
                      {showWalls && (
                        <div className={walls.length ? "sheet-two-col" : ""}>
                          {(wallsHeading || wallsLead) && (
                            <div className="sheet-stage-copy">
                              <IconParents size={30} className="text-red-deep" />
                              {wallsHeading && <h2 id="walls-h" data-cms-block="walls.heading" className="t-h2 mt-4 text-ink">{wallsHeading}</h2>}
                              {wallsLead && <p data-cms-block="walls.lead" className="t-lead sheet-stage-lead">{wallsLead}</p>}
                            </div>
                          )}
                          {walls.length > 0 && (
                            <dl data-cms-block="walls.items" className="sheet-promises">
                              {walls.map(({ label, line }, i) => (
                                <div key={i}>
                                  <dt>{label}</dt>
                                  <dd>{line}</dd>
                                </div>
                              ))}
                            </dl>
                          )}
                        </div>
                      )}
                      {showCheck && (
                        <div className={`sheet-review${showWalls ? " sheet-review-after-walls" : ""}${checkArtHidden ? "" : " sheet-review-with-art"}`}>
                          <ArtSpot page="app" k="spot.check" art="pugs-feather" tone={ART} opacity={0.65} className="sheet-review-art" />
                          <div>
                            {checkLine && <p data-cms-block="check.line" className="t-body">{checkLine}</p>}
                            {checkLink && <TextLink to="/ethical-ai" className="mt-3"><span data-cms-block="check.link">{checkLink}</span><IconArrow size={15} /></TextLink>}
                          </div>
                        </div>
                      )}
                    </Container>
                  </div>
                </Section>
              )}
              <div className="sheet-slot"><CmsSlot page="app" k="slot.after-walls" /></div>
            </>
          ),
        },
        {
          id: "Hear when it lands",
          pinned: true,
          node: (showNext || showClose) && (
            <Section pad="tight" className="sheet-ending" labelledBy={showNext && nextHeading ? "next-h" : undefined}>
              <Container width="wide" className="sheet-measure">
                {showNext && (
                  <div id="notify" className={`sheet-anchor sheet-contact${showNextNote ? " sheet-two-col" : ""}`}>
                    <div className="sheet-notify">
                      {nextHeading && <h2 id="next-h" data-cms-block="next.heading" className="t-h2 text-ink">{nextHeading}</h2>}
                      {nextLead && <p data-cms-block="next.lead" className="t-lead sheet-stage-lead">{nextLead}</p>}
                      {store && <Button href={store.href} className="mt-6">{storeLabel}<IconExternal size={15} /></Button>}
                      {nextCta && <div data-cms-block="next.cta"><NotifyForm cta={nextCta} icon={<IconBell size={16} />} done={nextDone || COPY["next.done"]} /></div>}
                    </div>
                    {showNextNote && <p data-cms-block="next.note" className="t-body sheet-contact-note">{nextNote}</p>}
                  </div>
                )}
                {showClose && (
                  <div className={`sheet-close${showNext ? " sheet-close-after-contact" : ""}`}>
                    {closeLine && <p className="t-body" data-cms-block="close.line">{closeLine}</p>}
                    <div className="flex flex-wrap gap-x-6 gap-y-3">
                      {closeShop && <TextLink to="/shop"><span data-cms-block="close.shop">{closeShop}</span><IconArrow size={15} /></TextLink>}
                      {closeShow && <TextLink href={SITE.showUrl}><span data-cms-block="close.show">{closeShow}</span><IconExternal size={14} /></TextLink>}
                    </div>
                  </div>
                )}
              </Container>
            </Section>
          ),
        },
      ]} />
    </div>
  );
}
