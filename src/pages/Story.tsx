import type { ReactNode } from "react";
import { Seo } from "@/components/Seo";
import { RealDogs } from "@/components/story/RealDogs";
import { Figure } from "@/components/Figure";
import { ArtBackdrop, LineArt } from "@/components/LineArt";
import { Settle } from "@/components/Settle";
import { MissionVideo } from "@/components/MissionVideo";
import { Container, Section, TextLink } from "@/components/ui";
import { DrawnRule, DrawnBox } from "@/components/draw/kit";
import "@/components/story/letter.css";
import { IconExternal, IconArrow } from "@/components/icons";
import { SITE } from "@/lib/site";
import { useTeam } from "@/components/team/useTeam";
import { useHidden, useSectionHidden, useImageBlock, splitParagraphs, useBlock, useList } from "@/lib/content";
import { resolveOrder } from "@/lib/pages";
import { ORDERABLE } from "@/components/story/cms";
import { CmsSlot } from "@/components/CmsSlot";
import { ArtSpot } from "@/components/ArtSpot";
import { PageSections } from "@/components/PageSections";
import { COPY } from "@/components/story/copy";
import { StoryPath } from "@/components/story/StoryPath";

/* ============================================================================
   The founder's story: a letter, signed.

   WHAT THIS PAGE IS. A letter from Conor Sexton to someone weighing up the
   company: an investor, a broadcaster, an educator, a parent. It is in his
   voice, first person, and it answers one question, which is whether there
   is a real person and a real reason behind the name.

   THE KIND OF PAGE DECIDES THE SHAPE, 2026-10-28. The page opens the way a
   letter opens (the writer, where he is writing from, the first sentence) and
   closes the way one closes (a name, then a postscript). Everything between
   is one continuous measure of his prose that only breaks for things he is
   showing you: the garden the show is set in, the characters that came out
   of it, and the two real dogs they were named after.

   No frame, no ground, no scrim, no claim. The first screen is a photograph
   of a man on paper and the first sentence of his own letter in the subpage
   headline size; the picture is beside the type, not behind it. There is one
   surface from the header to the footer, because the voice does not change.

   WHAT LEFT. The scrimmed garden with the headline on it, the "Our story"
   eyebrow and the aside, the pill pair, the margin headings and the 1.5px
   margin rule, the full-width pull quote (it repeated paragraph two word for
   word), the sunken well and the "short version" ledger (the letter read a
   second time as a CV), the four-face strip (the team page owns faces), the
   wall ground under the film, and the navy band with its three rows (every
   one of its links is inside the letter now). Nothing of his prose was cut:
   a sentence that had been lifted into a heading went back where it came
   from.

   THE GRID. One column template, repeated by every block of the letter so
   the prose always shares one left edge:

     xl  30rem portrait and margin | 38rem letter | the rest (objects)
     lg  18rem margin              | the letter and its objects
     under 1024, one column

   Column one carries the portrait and nothing else for the length of the
   page. That is the left margin of a letter. It never carries labels, notes
   or links.

   EVERY FACT HERE IS THE CLIENT'S. The dateline carries no year until the
   client gives one; the P.S. states the film's length as measured (ffprobe,
   63.85 s); nothing on the page says who narrates the film.
   ========================================================================== */

/* The letter, 2026-10-28: one centred column at a reading width, set like a
   magazine feature, with pictures floated left and right into it and the
   words wrapping round them. Two newspaper columns were tried first and the
   client found them hard to follow. */
/* Every block after the opening sits on the letter's one centred column. */
const GRID = "grid mx-auto w-full max-w-[52rem]";
/* The letter's own blocks. Between 768 and 1023 the page margin is 32px, too
   narrow for the pencil line beside the letter (StoryPath), so the letter
   gives the right margin 40px more there. */
const LETTER = `${GRID} md:max-lg:pr-10`;
/* Running text: one column, centred. `flow-root` keeps a float inside its
   own block so it never hangs into the next one. */
const PROSE = "flow-root break-words t-lead text-body [&>p]:mb-6 [&>p:last-child]:mb-0";

/* A provenance line under a picture. Mono, 13px, `text-body` rather than
   muted (muted is the floor of AA on the lightest paper). Right-aligned from
   lg; on a phone a right-aligned caption hangs off the picture it belongs
   to, so it sits left. */
function Caption({ children, className = "", block }: { className?: string; children: ReactNode; block?: string }) {
  return (
    <figcaption data-cms-block={block} className={`mt-3 max-w-[60ch] break-words font-mono text-[13px] leading-[1.6] tracking-[0.02em] text-body lg:ml-auto lg:text-right ${className}`}>
      {children}
    </figcaption>
  );
}

/* The registered and trade marks set as superscripts, so an editor can type
   the mark as a character and the page still sets it the way the rest of
   the site does. Built from React elements, never HTML. */
function Marks({ text }: { text: string }) {
  const parts = text.split(/([®™])/g);
  return (
    <>
      {parts.map((part, i) =>
        part === "®" || part === "™" ? (
          <sup key={i} className="text-[0.7em]">{part}</sup>
        ) : (
          part
        ),
      )}
    </>
  );
}

/* The show's title inside running text is a titled work, so it is <cite>,
   italic in the body face and the body colour. The split is on the name as
   site.ts spells it, so an edited paragraph keeps the treatment as long as
   it keeps the spelling. */
function WithCite({ text }: { text: string }) {
  const parts = text.split(SITE.showName);
  if (parts.length === 1) return <>{text}</>;
  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {i > 0 && <cite className="italic text-inherit">{SITE.showName}</cite>}
          {part}
        </span>
      ))}
    </>
  );
}

/* The page's sections in their designed order; the editor may move the
   unpinned ones (ORDERABLE in components/story/cms.ts). */
const NO_ORDER: { id: string }[] = [];
const SLOTS = ORDERABLE.sections.map((id) => ({ id, pinned: ORDERABLE.pinned?.includes(id) }));

export function Story() {
  /* Conor's portrait, read through useTeam() so a photo changed in the
     admin's Team panel changes here too. The story page's own image block
     wins over it when one is saved. */
  const { team } = useTeam();
  const conor = team.find((m) => m.name === "Conor Sexton");

  /* EDITABLE FROM THE ADMIN. Every string below is the page's own wording
     (components/story/copy.ts) until a content_blocks row replaces it, so
     with nothing saved the letter reads exactly as written. Hooks are called
     unconditionally, the same number of times on every render. The headline
     is rendered as plain text: nothing on this page sets a clause apart. */
  const dateline = useBlock("story", "hero.eyebrow_sub", COPY["hero.eyebrow_sub"]);
  const heroTitle = useBlock("story", "hero.title", COPY["hero.title"]);
  const heroImage = useImageBlock("story", "hero.image");
  const gardenImage = useImageBlock("story", "garden.image");
  const charactersImage = useImageBlock("story", "characters.image");
  const letterOpen = useBlock("story", "letter.open", COPY["letter.open"]);
  const letterSaw = splitParagraphs(useBlock("story", "letter.saw", COPY["letter.saw"]));
  const gardenCaption = useBlock("story", "garden.caption", COPY["garden.caption"]);
  const letterHere = splitParagraphs(useBlock("story", "letter.here", COPY["letter.here"]));
  const letterPeople = useBlock("story", "letter.people", COPY["letter.people"]);
  const letterBuild = splitParagraphs(useBlock("story", "letter.build", COPY["letter.build"]));
  const buildLink = useBlock("story", "build.link", COPY["build.link"]);
  const charactersCaption = useBlock("story", "characters.caption", COPY["characters.caption"]);
  const letterReach = splitParagraphs(useBlock("story", "letter.reach", COPY["letter.reach"]));
  const showLink = useBlock("story", "reach.show_link", COPY["reach.show_link"]);
  const appLink = useBlock("story", "reach.app_link", COPY["reach.app_link"]);
  const nextLead = useBlock("story", "next.lead", COPY["next.lead"]);
  const nextLink = useBlock("story", "next.link", COPY["next.link"]);
  const signName = useBlock("story", "sign.name", COPY["sign.name"]);
  const signRole = useBlock("story", "sign.role", COPY["sign.role"]);
  const filmPs = useBlock("story", "film.ps", COPY["film.ps"]);
  const filmNote = useBlock("story", "film.note", COPY["film.note"]);
  const closeLine = useBlock("story", "close.line", COPY["close.line"]);
  const closeLink = useBlock("story", "close.link", COPY["close.link"]);
  /* A hidden search title or description falls back to the default: a page
     cannot go without them. */
  const seoTitle = useBlock("story", "seo.title", COPY["seo.title"]) || COPY["seo.title"];
  const seoDescription = useBlock("story", "seo.description", COPY["seo.description"]) || COPY["seo.description"];

  /* Hide on the site: a hidden block renders nothing, a hidden section
     renders none of its blocks. */
  const heroImageHidden = useHidden("story", "hero.image");
  const gardenImageHidden = useHidden("story", "garden.image");
  const charactersImageHidden = useHidden("story", "characters.image");
  const dogsHeadingHidden = useHidden("story", "dogs.heading");
  const hTop = useSectionHidden("story", "Top of the letter");
  const hStart = useSectionHidden("story", "How it started");
  const hBackground = useSectionHidden("story", "Conor's background");
  const hPeople = useSectionHidden("story", "The people who build it");
  const hDogs = useSectionHidden("story", "The real Finn and Fia");
  const hReach = useSectionHidden("story", "Where families find us");
  const hSign = useSectionHidden("story", "Sign-off");
  const hFilm = useSectionHidden("story", "The mission film");
  const hClose = useSectionHidden("story", "Closing");

  /* One line per row: name, title, place. The year joins the place line only
     when the client supplies it in the admin; the page sets no date. */
  const datelineLines = hTop ? [] : dateline.split(/\s*\n\s*/).map((l) => l.trim()).filter(Boolean);

  /* What each region has to show, so an empty region leaves no empty box. */
  const showPortrait = !hTop && !heroImageHidden;
  const showTitle = !hTop && Boolean(heroTitle);
  const showOpen = !hTop && Boolean(letterOpen);
  const saw = hStart ? [] : letterSaw;
  const showGarden = !hStart && (!gardenImageHidden || Boolean(gardenCaption));
  const here = hBackground ? [] : letterHere;
  const showPeople = !hPeople && Boolean(letterPeople);
  const build = hPeople ? [] : letterBuild;
  const showCharacters = !hPeople && (!charactersImageHidden || Boolean(charactersCaption));
  const showBuildLink = !hPeople && Boolean(buildLink);
  const reach = hReach ? [] : letterReach;
  const showShowLink = !hReach && Boolean(showLink);
  const showAppLink = !hReach && Boolean(appLink);
  const showNextLead = !hSign && Boolean(nextLead);
  const showNextLink = !hSign && Boolean(nextLink);
  const showSign = !hSign && Boolean(signName || signRole);
  const showFilm = !hFilm;
  const showCloseLine = !hClose && Boolean(closeLine);
  const showCloseLink = !hClose && Boolean(closeLink);

  const moveOne = showPortrait || showOpen || saw.length > 0;
  const moveTwo = showGarden || here.length > 0;
  const moveThree = showPeople || build.length > 0 || showCharacters || showBuildLink;
  const showMasthead = datelineLines.length > 0;
  const part1 = showMasthead || showPortrait || showTitle || moveOne || moveTwo || moveThree;
  const moveFour = reach.length > 0 || showShowLink || showAppLink || showNextLead || showNextLink;
  const part2 = moveFour || showSign;
  const showClosing = showCloseLine || showCloseLink;

  /* The film and the closing line were one block; they are two so the film
     can move. When the film sits straight above the closing line (as
     designed) the gap between them is the one they always had. */
  const order = resolveOrder(SLOTS, useList("story", "layout.order", NO_ORDER).map((it) => it.id));
  const filmLast = order[order.indexOf("Closing") - 1] === "The mission film";
  const filmJoins = showFilm && filmLast && showClosing;

  return (
    <>
      <Seo
        title={seoTitle}
        description={seoDescription}
        path="/story"
      />

      {/* The pencil line down the letter's margin, drawn as it is read
          (components/story/StoryPath.tsx). It wraps every section so it can
          follow the letter through any order the editor saves. */}
      <StoryPath>
      <PageSections
        page="story"
        sections={[
          {
            id: "Top of the letter",
            pinned: true,
            node: (
              <>
                {/* ═══ THE LETTER, from the opening to the characters. One section, one
                    surface. ═══ */}
                {part1 && (
                  <Section labelledBy={heroTitle ? "story-h" : undefined} pad={["normal", "tight"]} className="path-part relative isolate overflow-hidden">
                    {/* The garden in the margins of the letter, design round 1
                        (2026-12-10): three of the show's own drawings at backdrop
                        strength, out in the paper either side of the reading column. */}
                    <ArtBackdrop
                      opacity={0.13}
                      items={[
                        { name: "flowers", top: "3%", right: "-3%", width: "clamp(9rem, 22vw, 21rem)", drift: "slow" },
                        { name: "bird-flying", top: "34%", left: "-2%", width: "clamp(8rem, 17vw, 17rem)", drift: "fast" },
                        { name: "daisies", top: "68%", right: "-4%", width: "clamp(8rem, 18vw, 18rem)", drift: "up", rotate: -6 },
                      ]}
                    />
                    <Container width="wide">
                      {/* THE MASTHEAD STRIP, 2026-10-28: the dateline's lines across one
                          row between drawn rules, the way a paper rules off its head. */}
                      {showMasthead && (
              <>
                          <div className="letter-double" aria-hidden="true">
                            <DrawnRule v={0} />
                            <DrawnRule v={2} />
                          </div>
                          <p className="letter-mast" data-cms-block="hero.eyebrow_sub">
                            {datelineLines.map((line, i) => (
                              <span key={i}>{line}</span>
                            ))}
                          </p>
                          <DrawnRule v={1} />
              </>
            )}
            {/* THE OPENING, design round 1 (2026-12-10): the first sentence of
                the letter, verbatim, centred across the page at display size.
                The portrait that stood beside it in a white box moved into the
                letter itself, below. Plain text: never passed through an
                emphasis helper. */}
            {showTitle && (
              <Settle className={showMasthead ? "mt-12 lg:mt-16" : ""}>
                <h1 id="story-h" data-cms-block="hero.title" className="t-display mx-auto max-w-[18ch] text-balance break-words text-center">
                  {heroTitle}
                </h1>
              </Settle>
            )}

            {/* MOVEMENT ONE: what he saw. Continuous prose, no headings, no
                margin rule. Conor's portrait is printed into the opening
                paragraphs on the right, the way a feature sets its writer:
                the white studio ground multiplies into the paper
                (.photo-on-paper over a paper-2 backing, because the page's own
                paper is a fixed layer the blend cannot reach), a drawn frame
                round it and a flower drawn over its top corner, out in the margin. A third of the
                column on a desktop, a little more on a phone, the text always
                wrapping round it. */}
            {moveOne && (
              <Settle className={`${LETTER} ${showTitle || showMasthead ? "mt-12 lg:mt-16" : ""}`}>
                <div data-path="col" className={`${PROSE} letter-dropcap`}>
                  {showPortrait && (
                    <figure data-cms-block="hero.image" data-path="pic" className="relative float-right mb-5 ml-5 mt-1.5 w-[40%] rotate-[1.2deg] sm:ml-8 sm:w-[34%]">
                      <div className="letter-print bg-paper-2">
                        <DrawnBox v={1} />
                        <Figure rounded="rounded-none"
                          asset="person.conor"
                          override={heroImage ?? conor?.photo ?? null}
                          className="photo-on-paper"
                          sizes="(min-width: 900px) 280px, 38vw"
                          priority
                        />
                      </div>
                      <LineArt name="flower" tone="var(--color-muted)" opacity={0.55} reveal className="absolute -right-5 -top-8 w-16 rotate-[8deg] sm:-right-12 sm:-top-10 sm:w-24" />
                    </figure>
                  )}
                  {showOpen && <p data-cms-block="letter.open">{letterOpen}</p>}
                  {saw.map((p, i) => <p key={i} data-cms-block="letter.saw">{p}</p>)}
                </div>
              </Settle>
            )}

            {/* MOVEMENT TWO: how he got here. The garden is floated left into
                the letter so the next paragraphs wrap round it. Centre 45 per
                cent keeps both pugs on the grass in frame. */}
            {moveTwo && (
              <Settle className={`${LETTER} mt-6`}>
                <div data-path="col" className={PROSE}>
                  {showGarden && (
                    <figure data-path="pic" className="mb-6 sm:float-left sm:mb-4 sm:mr-8 sm:w-[54%]">
                      {!gardenImageHidden && (
                        <div className="letter-print" data-cms-block="garden.image">
                          <DrawnBox v={0} />
                          <div className="overflow-hidden">
                            <Figure rounded="rounded-none"
                              asset="story.garden"
                              override={gardenImage}
                              className="scroll-zoom"
                              position="center 45%"
                              sizes="(min-width: 900px) 460px, 100vw"
                            />
                          </div>
                        </div>
                      )}
                      {gardenCaption && <Caption block="garden.caption"><Marks text={gardenCaption} /></Caption>}
                    </figure>
                  )}
                  {here.map((p, i) => <p key={i} data-cms-block="letter.here">{p}</p>)}
                </div>
              </Settle>
            )}

            {/* MOVEMENT THREE: the people, and the characters. The frame of the
                characters stands beside the paragraph that names Finn and Fia,
                floated so the text wraps round it. */}
            {moveThree && (
              <Settle className={`${LETTER} mt-6`}>
                <div data-path="col" className={PROSE}>
                  {showPeople && <p data-cms-block="letter.people">{letterPeople}</p>}
                  {build.slice(0, 1).map((p, i) => <p key={i} data-cms-block="letter.build"><WithCite text={p} /></p>)}
                  {showCharacters && (
                    <figure data-path="pic" className="mb-6 sm:float-right sm:mb-4 sm:ml-8 sm:w-[44%]">
                      {!charactersImageHidden && (
                        <div className="letter-print" data-cms-block="characters.image">
                          <DrawnBox v={1} />
                          <div className="overflow-hidden">
                            <Figure rounded="rounded-none" asset="home.characters" override={charactersImage} className="scroll-zoom" sizes="(min-width: 640px) 360px, 100vw" />
                          </div>
                        </div>
                      )}
                      {charactersCaption && <Caption block="characters.caption">{charactersCaption}</Caption>}
                    </figure>
                  )}
                  {build.slice(1).map((p, i) => <p key={i} data-cms-block="letter.build"><WithCite text={p} /></p>)}
                  {showBuildLink && (
                    <p className="pt-1" data-cms-block="build.link">
                      <TextLink to="/ethical-ai">{buildLink}<IconArrow size={15} /></TextLink>
                    </p>
                  )}
                </div>
              </Settle>
            )}
          </Container>
        </Section>
      )}

      <CmsSlot page="story" k="slot.after-letter" />
              </>
            ),
          },
          {
            id: "Where families find us",
            node: (
              <>
                {/* ═══ THE LETTER, continued: how it reaches you, the signature. Same
                    surface, same columns. ═══ */}
                {part2 && (
                  <Section as="div" pad={["tight", "normal"]} className="path-part relative isolate overflow-hidden">
                    <Container width="wide">
                      {/* MOVEMENT FOUR. The two routes out sit in the measure as an
                          inline list, and the last paragraph carries the one invitation
                          in his own words, followed by its link. */}
                      {moveFour && (
                        <Settle className={`${LETTER} relative`}>
                          {/* A bee drawn in the right margin beside the one run of the
                              letter with no picture in it. Wide screens only: under xl
                              the margin is too narrow to hold it clear of the text. */}
                          <ArtSpot page="story" k="spot.reach" art="bee" tone="var(--color-muted)" opacity={0.5} reveal className="absolute left-full top-4 ml-12 w-40 max-xl:hidden xl:block 2xl:w-48" />
                          <div data-path="col" className={PROSE}>
                            {reach.map((p, i) => <p key={i} data-cms-block="letter.reach">{p}</p>)}
                            {(showShowLink || showAppLink) && (
                              <ul className="flex flex-wrap gap-x-10 gap-y-3 pt-1 [&:not(:last-child)]:mb-3">
                                {showShowLink && (
                                  <li data-cms-block="reach.show_link">
                                    <TextLink href={SITE.showUrl}>{showLink}<IconExternal size={14} /></TextLink>
                                  </li>
                                )}
                                {showAppLink && (
                                  <li data-cms-block="reach.app_link">
                                    {/* One span: TextLink is an inline-flex with a gap, and a
                                        bare <sup> beside the name would float off the word. */}
                                    <TextLink to="/app">
                                      <span><Marks text={appLink} /></span>
                                      <IconArrow size={15} />
                                    </TextLink>
                                  </li>
                                )}
                              </ul>
                            )}
                            {showNextLead && <p className="pt-3" data-cms-block="next.lead">{nextLead}</p>}
                            {showNextLink && (
                              <p data-cms-block="next.link">
                                <TextLink to="/contact">{nextLink}<IconArrow size={15} /></TextLink>
                              </p>
                            )}
                          </div>
                        </Settle>
                      )}
                      {/* THE SIGNATURE. A short rule, a typeset name, a mono line. */}
                      {showSign && (
                        <Settle className={`${LETTER} ${moveFour ? "mt-14" : ""}`}>
                          {/* The name on the left, the two pugs drawn on the right: the
                              sign-off fills the line rather than hugging one edge. */}
                          <div data-path="sign" className="flex items-end justify-between gap-6 sm:gap-10">
                            <div className="min-w-0">
                              <DrawnRule v={1} className="max-w-[10rem]" />
                              {/* A <p>, not an h2 (a heading here would be out of order), so
                                  the display face is set on the element. */}
                              {signName && <p className="t-h2 mt-6 break-words font-display text-ink" data-cms-block="sign.name">{signName}</p>}
                              {signRole && <p className="mt-2 break-words font-mono text-[14px] uppercase leading-[1.7] tracking-[0.02em] text-body" data-cms-block="sign.role">{signRole}</p>}
                            </div>
                            <ArtSpot page="story" k="spot.signature" art="pugs-calm" tone="var(--color-muted)" opacity={0.6} reveal className="w-28 shrink-0 sm:w-52 lg:w-60" />
                          </div>
                        </Settle>
                      )}
                    </Container>
                  </Section>
                )}
                <CmsSlot page="story" k="slot.after-signature" />
              </>
            ),
          },
          {
            id: "The real Finn and Fia",
            node: (
              <>
                {/* ═══ THE ENCLOSURE. The eight photographs of the real Finn and Fia,
                    after the letter and its signature, just above the film. See
                    components/story/RealDogs.tsx for the framing. ═══ */}
                {!hDogs && (
                  <Section labelledBy={dogsHeadingHidden ? undefined : "dogs-h"} pad="tight">
                    <Container width="wide">
                      <RealDogs headingId="dogs-h" />
                    </Container>
                  </Section>
                )}
                <CmsSlot page="story" k="slot.after-photographs" />
              </>
            ),
          },
          {
            id: "The mission film",
            node: (
              /* ═══ THE POSTSCRIPT: the film, then the closing line, then the footer. ═══ */
              showFilm && (
                <Section as="div" pad={["tight", filmJoins ? "none" : filmLast ? "normal" : "tight"]}>
                  <Container width="wide">
                    {/* THE POSTSCRIPT. The film, on paper like everything else, with
                        one mono line above it and the credit under it. No heading. */}
                    <Settle>
                      <figure aria-label="The mission film">
                        {filmPs && <p className="break-words text-center font-mono text-[14px] leading-[1.7] tracking-[0.02em] text-body" data-cms-block="film.ps">{filmPs}</p>}
                        <div className={`letter-print ${filmPs ? "mt-4" : ""}`}>
                          <DrawnBox v={2} />
                          <MissionVideo />
                        </div>
                        {filmNote && <Caption block="film.note">{filmNote}</Caption>}
                      </figure>
                    </Settle>
                  </Container>
                </Section>
              )
            ),
          },
          {
            id: "Closing",
            pinned: true,
            node: (
              /* THE CLOSING LINE. One sentence and one link, story to team, then
                 the footer. Same markup as ClosingLine, built here so either half
                 can be hidden. */
              showClosing && (
                <Section as="div" pad={[filmJoins ? "none" : "tight", "normal"]}>
                  <Container width="wide">
                    <Settle className={`${GRID} ${filmJoins ? "mt-16 lg:mt-20" : ""}`}>
                      {/* Centred, a snail drawn above it: the last line of the page
                          is a short statement, not a paragraph. */}
                      <div className="text-center">
                        <ArtSpot page="story" k="spot.closing" art="snail" tone="var(--color-muted)" opacity={0.55} reveal className="mx-auto mb-6 block! w-24 sm:w-28" />
                        {showCloseLine && <p className="t-lead mx-auto max-w-[48ch] text-balance break-words text-ink" data-cms-block="close.line">{closeLine}</p>}
                        {showCloseLink && (
                          <p className="mt-3" data-cms-block="close.link">
                            <TextLink to="/team">
                              {closeLink}
                              <IconArrow size={15} />
                            </TextLink>
                          </p>
                        )}
                      </div>
                    </Settle>
                  </Container>
                </Section>
              )
            ),
          },
        ]}
      />
      </StoryPath>
    </>
  );
}

/* App.tsx lazy-loads the default; the named export is the one the admin run's
   registry checks for. Same component. */
export default Story;
