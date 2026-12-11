import { Seo } from "@/components/Seo";
import { Settle } from "@/components/Settle";
import { Container, Section, TextLink } from "@/components/ui";
import { ArtBackdrop } from "@/components/LineArt";
import { ArtSpot } from "@/components/ArtSpot";
import { PageSections } from "@/components/PageSections";
import { resolveOrder } from "@/lib/pages";
import { sized, sizedSet } from "@/lib/img";
import { PHASES } from "@/components/team/people";
import { useTeam } from "@/components/team/useTeam";
import { useSectionHidden, useList, useBlock } from "@/lib/content";
import { CmsSlot } from "@/components/CmsSlot";
import { IconArrow } from "@/components/icons";
import { COPY } from "@/components/teampage/copy";
import { ORDERABLE } from "@/components/teampage/cms";
import { Faces, withFace } from "@/components/teampage/Faces";
import { Register } from "@/components/teampage/Register";

/* ============================================================================
   Team and advisers: a register.

   REBUILT 2026-10-28 (docs/SUBPAGE-PLANS-2026-10-28.md, "## team"). The page
   is a credits page: the faces are the first screen at the scale of a
   magazine masthead, and under them one ruled register in which every person
   has a name, a role, what they do here in one paragraph, and a roll call of
   the five phases showing which ones they are in. Reading down the phase
   column tells the whole production story without a diagram.

   WHAT CAME OFF. The corner grid on the bench (identifier, aside, a claim
   headline at the hero's size), the per-print lean on the portraits, the
   sideways scroll strip on a phone, the lit review board of five slips (the
   five-phase sequence now has two renderings on the site, the home strip and
   the Responsible AI drawing, and this page carries the per-person key
   instead), the display claim over the biographies, the dots on a track, and
   the navy closing band with its two buttons. Every fact survives: the phase
   names are in the key line, the five phase sentences are the Responsible AI
   page's, and nothing in any biography is cut.

   The title is a label, not a sentence making a case. The home page argues;
   this page lists.

   The people, bios and phases live in src/components/team/people.ts, all of
   it the client's own account, and arrive through useTeam() so rows saved in
   the admin's Team panel replace the bundled lists once they load.
   ========================================================================== */

/** "https://www.example.ie/about" reads as "example.ie". */
function siteName(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/* The page's sections in their designed order; the editor may move the
   unpinned ones (ORDERABLE in components/teampage/cms.ts). */
const NO_ORDER: { id: string }[] = [];
const SLOTS = ORDERABLE.sections.map((id) => ({ id, pinned: ORDERABLE.pinned?.includes(id) }));

export default function Team() {
  const { team, advisors, experts } = useTeam();

  /* EDITABLE FROM THE ADMIN. Every string below is the page's own wording
     (components/teampage/copy.ts) until a content_blocks row replaces it. */
  const heroTitle = useBlock("team", "hero.title", COPY["hero.title"]);
  const registerHeading = useBlock("team", "register.heading", COPY["register.heading"]);
  const registerKey = useBlock("team", "register.key", COPY["register.key"]);
  const phasesLabel = useBlock("team", "register.phases", COPY["register.phases"]);
  const accountLead = useBlock("team", "register.account", COPY["register.account"]);
  const accountLink = useBlock("team", "register.account_link", COPY["register.account_link"]);
  const adviserHeading = useBlock("team", "adviser.heading", COPY["adviser.heading"]);
  const adviserLead = useBlock("team", "adviser.lead", COPY["adviser.lead"]);
  const expertsHeading = useBlock("team", "experts.heading", COPY["experts.heading"]);
  const expertsLead = useBlock("team", "experts.lead", COPY["experts.lead"]);
  const expertsEmpty = useBlock("team", "experts.empty", COPY["experts.empty"]);
  const closeLead = useBlock("team", "close.lead", COPY["close.lead"]);
  const closeLink = useBlock("team", "close.link", COPY["close.link"]);
  /* A hidden search title or description falls back to the default: a page
     cannot go without them. */
  const seoTitle = useBlock("team", "seo.title", COPY["seo.title"]) || COPY["seo.title"];
  const seoDescription = useBlock("team", "seo.description", COPY["seo.description"]) || COPY["seo.description"];

  /* Hide on the site: a hidden section renders none of its blocks. */
  const hTop = useSectionHidden("team", "Top of the page");
  const hPeople = useSectionHidden("team", "The people");
  const hAdviser = useSectionHidden("team", "Adviser");
  const hExperts = useSectionHidden("team", "Experts");
  const hClose = useSectionHidden("team", "Closing");

  const showTitle = !hTop && Boolean(heroTitle);
  /* Faces draws nothing under two portraits; the band then carries the title
     alone, and with no title either it is not drawn at all, rather than
     standing as an empty green block. */
  const faces = [...team, ...advisors];
  const showFaces = withFace(faces).length >= 2;
  const showKey = !hPeople && Boolean(phasesLabel || registerKey || accountLead || accountLink);
  const showClosing = !hClose && Boolean(closeLead || closeLink);
  /* The paper band's foot padding belongs to whichever part comes last, in
     the order the editor set (the designed order unless they moved one). */
  const order = resolveOrder(SLOTS, useList("team", "layout.order", NO_ORDER).map((it) => it.id));
  const hiddenPart: Record<string, boolean> = { "The people": hPeople, Adviser: hAdviser, Experts: hExperts };
  const isFoot = (id: string) => !showClosing && order.slice(order.indexOf(id) + 1).every((x) => hiddenPart[x] ?? true);
  const footPeople = isFoot("The people");
  const footAdviser = isFoot("Adviser");
  const footExperts = isFoot("Experts");

  return (
    <>
      <Seo title={seoTitle} description={seoDescription} path="/team" />

      <PageSections
        page="team"
        sections={[
          {
            id: "Top of the page",
            pinned: true,
            node: (
              <>
                {/* ═══ 1. THE OPENING BAND: the label, the one paragraph, the faces.
                    On the grove, the green of the knitted jumpers Finn and Fia wear in
                    every render, the one band on the site where the company's own
                    faces are the content. The dark ground is what makes eight sittings
                    taken in eight places read as one group. The band ends on the
                    second row's roles; no rule anywhere in it. ═══ */}
                {/* `open` above, `normal` below: the plan asks for 96px under the
                    second row's roles, and 88 is the nearest step the spacing contract
                    has. */}
                {!hTop && (showTitle || showFaces) && (
                  <Section className="bench grove relative isolate overflow-hidden" pad={["open", "normal"]} labelledBy={showTitle ? "team-h" : undefined}>
                    {/* Design round 1 (2026-12-10): the show's drawings in cream at
                        backdrop strength on the grove, out at the edges and behind the
                        portraits rather than under the names. */}
                    <ArtBackdrop
                      tone="var(--color-raised)"
                      opacity={0.1}
                      items={[
                        { name: "pugs-feather", top: "2%", right: "-2%", width: "clamp(9rem, 20vw, 20rem)", drift: "slow" },
                        { name: "bird-branch", top: "40%", left: "-5%", width: "clamp(8rem, 16vw, 16rem)", drift: "fast", flip: true },
                        { name: "fuchsia", top: "78%", right: "-3%", width: "clamp(7rem, 14vw, 14rem)", drift: "up" },
                      ]}
                    />
                    <Container width="wide">
                      {/* The masthead line: the label alone, the h1 in Calistoga,
                          centred over the faces. */}
                      {showTitle && (
                        <Settle>
                          <h1 id="team-h" className="t-h1 mx-auto max-w-[24ch] text-balance break-words text-center" data-cms-block="hero.title">
                            {heroTitle}
                          </h1>
                        </Settle>
                      )}
                      {/* The register's faces, in the register's order: TEAM then
                          ADVISORS, portraits only. Four and four at lg, two across on a
                          phone. */}
                      {showFaces && (
                        <div className={showTitle ? "mt-10 lg:mt-14" : ""}>
                          <Faces people={faces} />
                        </div>
                      )}
                    </Container>
                  </Section>
                )}
                <CmsSlot page="team" k="slot.after-faces" />
              </>
            ),
          },
          {
            id: "The people",
            node: (
              <>
                {/* ═══ 2. THE REGISTER, on paper. One band in four sections so editor
                    sections can sit between them; `flow-root` keeps each section's inner
                    margins inside its own paper. ═══ */}
                {!hPeople && (
                  <Section className="relative isolate flow-root overflow-hidden bg-paper-2" pad={footPeople ? ["none", "normal"] : "none"} labelledBy={registerHeading ? "register-h" : undefined}>
                    {/* Garden drawings down the far edges of the register, clear of
                        the biography column. */}
                    <ArtBackdrop
                      opacity={0.11}
                      items={[
                        { name: "flowers", top: "8%", right: "-6%", width: "clamp(8rem, 15vw, 15rem)", drift: "slow" },
                        { name: "robin", top: "46%", left: "-7%", width: "clamp(7rem, 12vw, 12rem)", drift: "fast" },
                        { name: "daisies", top: "80%", right: "-5%", width: "clamp(8rem, 14vw, 14rem)", drift: "up" },
                      ]}
                    />
                    <Container width="wide">
                      {(registerHeading || showKey) && (
                        <Settle className="pt-18 text-center">
                          {/* The two pugs drawn in above the register's label. */}
                          <ArtSpot page="team" k="spot.register" art="pug-flower" tone="var(--color-muted)" opacity={0.55} reveal className="mx-auto mb-6 block! w-28 sm:w-36" />
                          {/* The register's label, centred at section size so the paper
                              band opens on a heading rather than a run of small type. */}
                          {registerHeading && (
                            <h2 id="register-h" className="t-h2 mx-auto max-w-[30ch] text-balance break-words" data-cms-block="register.heading">
                              {registerHeading}
                            </h2>
                          )}
                          {/* The key, one line: the five phase names in mono, then the
                              sentence in the company's words, then where the full account
                              is. Middle dots between the names, never a dash. */}
                          {showKey && (
                            <p className="t-body mx-auto mt-5 max-w-[66ch] text-pretty break-words">
                              {phasesLabel && (
                                <>
                                  <strong className="font-bold" data-cms-block="register.phases">{phasesLabel}</strong>{" "}
                                </>
                              )}
                              {PHASES.map((s, i) => (
                                <span key={s.n}>
                                  <span className="whitespace-nowrap font-mono text-[14px] uppercase tracking-[0.14em]">
                                    {Number(s.n)} {s.phase}
                                  </span>
                                  {i < PHASES.length - 1 ? " · " : ". "}
                                </span>
                              ))}
                              {registerKey && (
                                <>
                                  <span data-cms-block="register.key">{registerKey}</span>{" "}
                                </>
                              )}
                              {accountLead && (
                                <>
                                  <span data-cms-block="register.account">{accountLead}</span>{" "}
                                </>
                              )}
                              {accountLink && (
                                <>
                                  <span data-cms-block="register.account_link">
                                    <TextLink to="/ethical-ai" className="text-[17px]!">
                                      {accountLink}
                                    </TextLink>
                                  </span>
                                  .
                                </>
                              )}
                            </p>
                          )}
                        </Settle>
                      )}
                      <div className={registerHeading || showKey ? "mt-12 lg:mt-16" : "pt-18"}>
                        <Register people={team} phases={PHASES} />
                      </div>
                    </Container>
                  </Section>
                )}
                <CmsSlot page="team" k="slot.after-register" />
              </>
            ),
          },
          {
            id: "Adviser",
            node: (
              <>
                {/* The adviser block: a rule, a sub-head inside the set, the note,
                    then the row in the same shape. */}
                {!hAdviser && (
                  <Section as="div" className="bg-paper-2 flow-root" pad={footAdviser ? ["none", "normal"] : "none"}>
                    <Container width="wide">
                      <div className="hairline mt-16 pt-10 lg:mt-20 lg:pt-14">
                        {(adviserHeading || adviserLead) && (
                          <div className="scroll-rise text-center">
                            {adviserHeading && <h2 className="t-h3 mx-auto max-w-[40ch] text-balance break-words" data-cms-block="adviser.heading">{adviserHeading}</h2>}
                            {adviserLead && <p className="t-body mx-auto mt-3 max-w-[62ch] text-pretty break-words" data-cms-block="adviser.lead">{adviserLead}</p>}
                          </div>
                        )}
                        <div className="mt-10">
                          <Register people={advisors} phases={PHASES} />
                        </div>
                      </div>
                    </Container>
                  </Section>
                )}
              </>
            ),
          },
          {
            id: "Experts",
            node: (
              <>
                {/* Experts: specialists involved in the project, added in the admin
                    (people.type = 'expert'). No bundled list, so nothing here is ever
                    invented. Each name links out to their own site. Shown even while
                    empty (David, 2026-11-02), with one plain line in place of the list
                    until Conor adds the first expert. */}
                {!hExperts && (
                  <Section as="div" className="bg-paper-2 flow-root" pad={footExperts ? ["none", "normal"] : "none"}>
                    <Container width="wide">
                      <div id="experts" className="hairline mt-16 scroll-mt-28 pt-10 lg:mt-20 lg:pt-14">
                        {(expertsHeading || expertsLead) && (
                          <div className="scroll-rise text-center">
                            {expertsHeading && <h2 className="t-h3 mx-auto max-w-[40ch] text-balance break-words" data-cms-block="experts.heading">{expertsHeading}</h2>}
                            {expertsLead && <p className="t-body mx-auto mt-3 max-w-[62ch] text-pretty break-words" data-cms-block="experts.lead">{expertsLead}</p>}
                          </div>
                        )}
                        {experts.length === 0 && expertsEmpty && (
                          <p className="t-body mx-auto mt-10 max-w-[62ch] text-center text-muted" data-cms-block="experts.empty">{expertsEmpty}</p>
                        )}
                        {experts.length > 0 && (
                        /* Three across only from xl: at 1024 a third of the container
                           less the 64px portrait left about 200px for a name and a
                           paragraph, a few words to the line. */
                        <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 xl:grid-cols-3 xl:gap-x-14">
                          {experts.map((m) => (
                            <li key={m.name} className="hairline flex min-w-0 gap-4 pt-6">
                              {m.photo && (
                                <img
                                  src={sized(m.photo.url, 128)}
                                  srcSet={sizedSet(m.photo.url, [64, 128, 192])}
                                  sizes="64px"
                                  alt={m.photo.alt}
                                  width={64}
                                  height={64}
                                  loading="lazy"
                                  decoding="async"
                                  className="size-16 shrink-0 rounded-full bg-paper-1 object-cover"
                                />
                              )}
                              <div className="min-w-0">
                                <p className="t-h3 font-display leading-tight [overflow-wrap:anywhere]">{m.name}</p>
                                <p className="eyebrow eyebrow-sm mt-2 [overflow-wrap:anywhere]">{m.role}</p>
                                {m.bio[0] && <p className="t-body mt-3 break-words">{m.bio[0]}</p>}
                                {/* The address itself is shown, not "Visit website": the
                                    credential is that they have a practice of their own. */}
                                {m.website && (
                                  <a
                                    href={m.website}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="link-draw mt-3 inline-block max-w-full text-[15px] font-semibold [overflow-wrap:anywhere] text-red-deep"
                                  >
                                    {siteName(m.website)}
                                    <span aria-hidden="true">{"\u00a0"}↗</span>
                                    <span className="sr-only"> (opens in a new tab)</span>
                                  </a>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                        )}
                      </div>
                    </Container>
                  </Section>
                )}
                <CmsSlot page="team" k="slot.before-closing" />
              </>
            ),
          },
          {
            id: "Closing",
            pinned: true,
            node: (
              <>
                {/* ═══ 3. THE CLOSING: one line and one link, then the footer. The
                    reading order is team to Responsible AI. Same markup as ClosingLine,
                    built here so either half can be hidden. ═══ */}
                {showClosing && (
                  <Section as="div" className="bg-paper-2 flow-root" pad={["none", "normal"]}>
                    <Container width="wide">
                      <div className="scroll-rise mt-20 text-center lg:mt-24">
                        <ArtSpot page="team" k="spot.closing" art="snail" tone="var(--color-muted)" opacity={0.55} reveal className="mx-auto mb-6 block! w-24 sm:w-28" />
                        {closeLead && <p className="t-lead mx-auto max-w-[52ch] text-balance break-words text-ink" data-cms-block="close.lead">{closeLead}</p>}
                        {closeLink && (
                          <p className="mt-3" data-cms-block="close.link">
                            <TextLink to="/ethical-ai">
                              {closeLink}
                              <IconArrow size={15} />
                            </TextLink>
                          </p>
                        )}
                      </div>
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
