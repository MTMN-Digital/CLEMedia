import { useState } from "react";
import { Seo } from "@/components/Seo";
import { Settle } from "@/components/Settle";
import { Figure } from "@/components/Figure";
import { Container, Section, Kicker, TextLink } from "@/components/ui";
import { IconExternal, IconArrow } from "@/components/icons";
import { ClosingLine } from "@/components/ClosingLine";
import { EPISODES } from "@/lib/episodes";
import { STUDY_OPEN } from "@/components/casestudy/config";
import { type RouteId, RouteChips, RoutePanel } from "@/components/casestudy/RoutePicker";
import { TwoRoutes } from "@/components/casestudy/TwoRoutes";
import { SheetRow } from "@/components/casestudy/SheetRow";
import { Questionnaire } from "@/components/casestudy/Questionnaire";
import { useSectionHidden, useList, useBlock } from "@/lib/content";
import { CmsSlot } from "@/components/CmsSlot";
import { ArtBackdrop } from "@/components/LineArt";
import { ArtSpot } from "@/components/ArtSpot";
import { PageSections } from "@/components/PageSections";
import { Beside } from "@/components/casestudy/Beside";
import { Facts } from "@/components/casestudy/Facts";
import { COPY } from "@/components/casestudy/copy";
import { STEP_BODIES, FOR_STUDY, ANSWERS, APART } from "@/components/casestudy/lists";

/* ============================================================================
   The cross-border case study: a protocol sheet.

   WHAT THE CLIENT ASKED FOR, from their brief: a dedicated section and a
   participant journey, "rather than only an announcement or a future-results
   page". So the page is the study's one-page registration: a name, the
   structure drawn, the facts beside it, then who it is for, the procedure in
   four steps, what will be published, the questionnaire's status, and what
   happens to the answers. One surface, paper, end to end.

   REBUILT 2026-10-28 (docs/SUBPAGE-PLANS-2026-10-28.md, "## case-study").
   The page used to open on the episode's title slate scrimmed under a
   two-line claim, then run six bands and 2,500px of a draft questionnaire
   that could not be sent. It now opens on the route drawing with the two
   chips driving it (the one interactive object on the site that is not a
   form), the status facts beside it as plain ruled rows, and every section
   after that is one row of the sheet with a mono label in the margin. No
   numerals in the margin, no dotted leaders, no cards, no bands.

   WHAT IS NOT HERE, ON PURPOSE. The games, the colouring materials, Paula's
   offline activity, the participant information, the approved questions,
   the date the study opens, how many schools or families are taking part,
   who an educator contacts before it opens, and any finding have all not
   been supplied. Each is a row that says so in words. Nothing on the page is
   invented to fill one.

   THE GATE. The questionnaire mounts only when STUDY_OPEN is true
   (casestudy/config.ts); see the comment at the mount.
   ========================================================================== */

const EPISODE = EPISODES.find((e) => e.n === "003")!;

/* Behind the sheet: three garden drawings on the paper the rows leave
   empty, under the opening's drawing, under a margin label, and beside the
   closing line. Positions are percentages of the page. */
const BACKDROP: Parameters<typeof ArtBackdrop>[0]["items"] = [
  { name: "daisies", top: "16%", left: "-5%", width: "14rem", rotate: -6 },
  { name: "bee", top: "56%", left: "0.5%", width: "10rem", drift: "fast" },
  { name: "caterpillar", top: "73%", left: "4%", width: "15rem", drift: "up" },
];

export default function CaseStudy() {
  /* The route lives here so the drawing, the chips, the framework panel and
     (when the study opens) the questionnaire all read one choice. */
  const [route, setRoute] = useState<RouteId>("ireland");

  /* EDITABLE FROM THE ADMIN. Every string below is the page's own wording
     (components/casestudy/copy.ts) until a content_blocks row replaces it.
     The status rows follow STUDY_OPEN and the episode table and stay here:
     they state what is and is not supplied, which is a fact. */
  const title = useBlock("case-study", "hero.title", COPY["hero.title"]);
  const lead = useBlock("case-study", "hero.lead", COPY["hero.lead"]);
  const statusFoot = useBlock("case-study", "status.foot", COPY["status.foot"]);
  /* The margin labels, one per row of the sheet, in page order. */
  const routeLabel = useBlock("case-study", "route.label", COPY["route.label"]);
  const whoLabel = useBlock("case-study", "who.label", COPY["who.label"]);
  const stepsLabel = useBlock("case-study", "steps.label", COPY["steps.label"]);
  const pubLabel = useBlock("case-study", "pub.label", COPY["pub.label"]);
  const pubStudy = useBlock("case-study", "pub.study", COPY["pub.study"]);
  const qLabel = useBlock("case-study", "q.label", COPY["q.label"]);
  /* The four step titles. Four hooks, always called, in order. */
  const step1 = useBlock("case-study", "step.1.title", COPY["step.1.title"]);
  const step2 = useBlock("case-study", "step.2.title", COPY["step.2.title"]);
  const step3 = useBlock("case-study", "step.3.title", COPY["step.3.title"]);
  const step4 = useBlock("case-study", "step.4.title", COPY["step.4.title"]);
  const stepTitles = [step1, step2, step3, step4];
  const routeLine = useBlock("case-study", "route.heading", COPY["route.heading"]);
  const askHeading = useBlock("case-study", "ask.heading", COPY["ask.heading"]);
  const askBody = useBlock("case-study", "ask.body", COPY["ask.body"]);
  const stepsWatch = useBlock("case-study", "steps.watch", COPY["steps.watch"]);
  const outHeading = useBlock("case-study", "out.heading", COPY["out.heading"]);
  const qBody = useBlock("case-study", "q.body", COPY["q.body"]);
  const dataHeading = useBlock("case-study", "data.heading", COPY["data.heading"]);
  const dataLead = useBlock("case-study", "data.lead", COPY["data.lead"]);
  const closeLine = useBlock("case-study", "close.line", COPY["close.line"]);
  const closeLink = useBlock("case-study", "close.link", COPY["close.link"]);

  const eyebrow = useBlock("case-study", "head.eyebrow", COPY["head.eyebrow"]);
  const slateCaption = useBlock("case-study", "step2.caption", COPY["step2.caption"]);
  const watchLink = useBlock("case-study", "step2.link", COPY["step2.link"]);
  const qStatus = useBlock("case-study", "q.status", COPY["q.status"]);
  const privacyLink = useBlock("case-study", "data.privacy", COPY["data.privacy"]);
  const fl_status = useBlock("case-study", "facts.status.label", COPY["facts.status.label"]);
  const fl_opens = useBlock("case-study", "facts.opens.label", COPY["facts.opens.label"]);
  const fl_routes = useBlock("case-study", "facts.routes.label", COPY["facts.routes.label"]);
  const fl_episode = useBlock("case-study", "facts.episode.label", COPY["facts.episode.label"]);
  const fl_materials = useBlock("case-study", "facts.materials.label", COPY["facts.materials.label"]);
  const fl_questionnaire = useBlock("case-study", "facts.questionnaire.label", COPY["facts.questionnaire.label"]);
  const fl_results = useBlock("case-study", "facts.results.label", COPY["facts.results.label"]);
  const fv_opens = useBlock("case-study", "facts.opens", COPY["facts.opens"]);
  const fv_routes = useBlock("case-study", "facts.routes", COPY["facts.routes"]);
  const fv_materials = useBlock("case-study", "facts.materials", COPY["facts.materials"]);
  const fv_questionnaire = useBlock("case-study", "facts.questionnaire", COPY["facts.questionnaire"]);
  const fv_results = useBlock("case-study", "facts.results", COPY["facts.results"]);
  const stepBodies = useList("case-study", "steps.bodies", STEP_BODIES);
  const forStudy = useList("case-study", "pub.items", FOR_STUDY);
  const apart = useList("case-study", "out.items", APART);
  const answers = useList("case-study", "data.items", ANSWERS);

  const statusClosed = useBlock("case-study", "status.closed", COPY["status.closed"]);
  const statusOpen = useBlock("case-study", "status.open", COPY["status.open"]);
  const status = STUDY_OPEN ? statusOpen : statusClosed;
  const seoTitle = useBlock("case-study", "seo.title", COPY["seo.title"]);
  const seoDescription = useBlock("case-study", "seo.description", COPY["seo.description"]);

  /* One flag per registry section: true when the editor hid it. */
  const hOpening = useSectionHidden("case-study", "Opening");
  const hRoute = useSectionHidden("case-study", "The route");
  const hWho = useSectionHidden("case-study", "Who it is for");
  const hSteps = useSectionHidden("case-study", "The four steps");
  const hPub = useSectionHidden("case-study", "To be published");
  const hQ = useSectionHidden("case-study", "The questionnaire");
  const hData = useSectionHidden("case-study", "Your answers");
  const hClose = useSectionHidden("case-study", "Closing");

  const facts = [
    { label: fl_status, labelKey: "facts.status.label", value: status ? <strong data-cms-block={STUDY_OPEN ? "status.open" : "status.closed"} className="font-semibold">{status}</strong> : "" },
    { label: fl_opens, labelKey: "facts.opens.label", value: fv_opens, valueKey: "facts.opens" },
    { label: fl_routes, labelKey: "facts.routes.label", value: fv_routes, valueKey: "facts.routes" },
    { label: fl_episode, labelKey: "facts.episode.label", value: `${EPISODE.n}, ${EPISODE.title}, ${EPISODE.runtime}` },
    { label: fl_materials, labelKey: "facts.materials.label", value: fv_materials, valueKey: "facts.materials" },
    { label: fl_questionnaire, labelKey: "facts.questionnaire.label", value: fv_questionnaire, valueKey: "facts.questionnaire" },
    { label: fl_results, labelKey: "facts.results.label", value: fv_results, valueKey: "facts.results" },
  ];
  const hasFacts = facts.some((r) => r.label && r.value);
  const pubGroup = Boolean(pubStudy) || forStudy.length > 0;
  const outGroup = Boolean(outHeading) || apart.length > 0;

  return (
    <>
      <Seo title={seoTitle} description={seoDescription} path="/case-study" />

      <Section as="div" pad={["none", "normal"]} className="relative isolate pt-12 sm:pt-14 lg:pt-16">
        {/* The garden behind the sheet, faint, moving at its own pace as the
            page scrolls. Set where the rows leave paper, not under text. */}
        <ArtBackdrop opacity={0.12} items={BACKDROP} className="hidden lg:block" />
        <Container width="wide">
          <article className="proto break-words">
            <PageSections
              page="case-study"
              sections={[
                {
                  id: "Opening", pinned: true,
                  node: (
                    <>
                      {/* ═══ THE OPENING. One mono line with the status at its right
                          end, the study's name, the subtitle, then the object: the
                          route drawing with its chips, and the facts beside it as a
                          plain ruled list, the way a figure has a key. ═══ */}
                      {!hOpening && (
                        <>
                          <Settle className="proto-head">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                              {eyebrow && (
                                <p data-cms-block="head.eyebrow" className="font-mono text-[14px] uppercase leading-[1.7] tracking-[0.16em] text-body">{eyebrow}</p>
                              )}
                              {/* The only Kicker on the page, and it is a status. */}
                              {status && (
                                <span className={eyebrow ? "contents" : "ml-auto"} data-cms-block={STUDY_OPEN ? "status.open" : "status.closed"}>
                                  <Kicker>{status}</Kicker>
                                </span>
                              )}
                            </div>
                            {/* Title and drawing on the left, the long lead on the right
                                at `lg`, so the opening fills the sheet instead of
                                running one narrow column down its left edge. */}
                            {(title || lead) && (
                              <div className="lg:grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-x-16 xl:gap-x-24">
                                <div className="min-w-0">
                                  {title && <h1 data-cms-block="hero.title" className="t-h1 mt-6 max-w-[16ch]">{title}</h1>}
                                  <ArtSpot
                                    page="case-study"
                                    k="spot.opening"
                                    art="bird-flying"
                                    reveal
                                    tone="var(--color-muted)"
                                    opacity={0.5}
                                    className="mt-8 w-40 sm:w-48 lg:mt-10 lg:w-56 xl:w-64"
                                  />
                                </div>
                                {lead && <p data-cms-block="hero.lead" className="t-lead mt-6 max-w-[58ch] text-body lg:mt-8">{lead}</p>}
                              </div>
                            )}
                          </Settle>

                          <div className="hairline mt-10 grid gap-y-10 pb-10 pt-10 sm:pb-12 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-x-16 lg:pb-14">
                            {/* The drawing and its control. At `sm` and up the drawing
                                draws itself and the chips sit under its first node; on a
                                phone the chips come first and the drawing's list form
                                follows them, so the choice is inside the first screen. */}
                            <div className="flex min-w-0 flex-col gap-8 sm:gap-4">
                              <div className="order-2 sm:order-1">
                                <TwoRoutes route={route} />
                              </div>
                              <RouteChips route={route} onChange={setRoute} className="order-1 sm:order-2" />
                            </div>

                            {/* The facts. Seven rows, no heading, no leaders. They settle
                                as the drawing's last node lands: `--i` is pre-set so the
                                Settle's stagger (60ms a step) begins at about 1.6s. */}
                            <Settle className="proto-facts min-w-0">
                              {hasFacts && (
                                <div style={{ "--i": "27" } as React.CSSProperties}>
                                  <Facts rows={facts} />
                                </div>
                              )}
                              {statusFoot && (
                                <p data-cms-block="status.foot" className="t-body mt-5 max-w-[44ch] text-body" style={{ "--i": "28" } as React.CSSProperties}>
                                  {statusFoot}
                                </p>
                              )}
                            </Settle>
                          </div>
                        </>
                      )}

                      <CmsSlot page="case-study" k="slot.after-opening" />
                    </>
                  ),
                },
                {
                  id: "The route",
                  node: (
                    <>
                      {/* ═══ THE ROUTE YOU CHOSE. The sentence, then the chosen
                          framework's panel, driven by the chips in the opening. ═══ */}
                      {!hRoute && (
                        <SheetRow id="route-h" label={routeLabel} blockKey="route.label">
                          <Settle>
                            {routeLine && <p data-cms-block="route.heading" className="t-body max-w-[62ch] text-ink">{routeLine}</p>}
                            <div className={routeLine ? "mt-9" : ""}>
                              <RoutePanel route={route} />
                            </div>
                          </Settle>
                        </SheetRow>
                      )}
                    </>
                  ),
                },
                {
                  id: "Who it is for",
                  node: (
                    <>
                      {/* ═══ WHO IT IS FOR. A description of a group, and what is still
                          being confirmed. Nothing here says how to take part: the
                          client has not named the contact, so the page does not. ═══ */}
                      {!hWho && (
                        <SheetRow id="who-h" label={whoLabel} blockKey="who.label">
                          <Beside art="bluebird" spot="spot.who">
                            <Settle>
                              {askHeading && <h3 data-cms-block="ask.heading" className="t-h3 max-w-[30ch]">{askHeading}</h3>}
                              {askBody && (
                                <p data-cms-block="ask.body" className={`t-body max-w-[60ch] text-body ${askHeading ? "mt-4" : ""}`}>{askBody}</p>
                              )}
                            </Settle>
                          </Beside>
                        </SheetRow>
                      )}
                    </>
                  ),
                },
                {
                  id: "The four steps",
                  node: (
                    <>
                      {/* ═══ THE FOUR STEPS. The procedure, numbered inside the content
                          because it is a procedure, not a document margin. Step 2
                          carries the page's one image: the episode's slate as a
                          captioned thumbnail, with the same YouTube link the home
                          filmstrip's slate carries. ═══ */}
                      {!hSteps && (
                        <SheetRow id="steps-h" label={stepsLabel} blockKey="steps.label">
                          {stepBodies.length > 0 && (
                            <Settle as="ol" className="border-t-[1.5px] border-rule">
                              {stepBodies.map((step, i) => (
                                <li
                                  key={i}
                                  className="grid grid-cols-[4.25rem_minmax(0,1fr)] items-baseline gap-x-5 gap-y-2 border-b-[1.5px] border-rule py-6 sm:gap-x-8 lg:grid-cols-[6rem_minmax(0,20rem)_minmax(0,1fr)] lg:py-7 lg:gap-x-12"
                                >
                                  <span aria-hidden="true" className="t-h2 tnum font-display leading-none text-ink">
                                    {i + 1}
                                  </span>
                                  {/* Keeps the body in the last column when a title is hidden. */}
                                  {stepTitles[i % stepTitles.length] ? (
                                    <h3 data-cms-block={`step.${(i % stepTitles.length) + 1}.title`} className="t-h3">{stepTitles[i % stepTitles.length]}</h3>
                                  ) : (
                                    <span aria-hidden="true" className="hidden lg:block" />
                                  )}
                                  <div className="col-start-2 lg:col-start-3">
                                    {step.body && <p data-cms-block="steps.bodies" className="t-body max-w-[50ch] text-body">{step.body}</p>}
                                    {i === 1 && (
                                      <>
                                        {EPISODE.line && <p className="t-body mt-3 max-w-[54ch] text-body">{EPISODE.line}</p>}
                                        {stepsWatch && <p data-cms-block="steps.watch" className="t-body mt-3 max-w-[54ch] text-body">{stepsWatch}</p>}
                                        {/* The slate, 220px at `lg`, 180px at `sm`, the full
                                            measure on a phone, with its provenance caption
                                            and the link beside it. */}
                                        <figure className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-[180px_minmax(0,1fr)] lg:grid-cols-[220px_minmax(0,1fr)]">
                                          <Figure
                                            asset={EPISODE.asset}
                                            sizes="(min-width: 1024px) 220px, (min-width: 640px) 180px, 100vw"
                                            rounded="rounded-[var(--radius-md)]"
                                          />
                                          <figcaption className="self-end">
                                            {slateCaption && (
                                              <p data-cms-block="step2.caption" className="font-mono text-[13px] leading-[1.6] tracking-[0.02em] text-body">
                                                {slateCaption}
                                              </p>
                                            )}
                                            <p className="tnum mt-2 font-mono text-[13px] uppercase leading-[1.6] tracking-[0.16em] text-body">
                                              Episode {EPISODE.n}, {EPISODE.runtime}
                                            </p>
                                            {EPISODE.href && watchLink && (
                                              <p className="mt-3">
                                                <TextLink href={EPISODE.href}>
                                                  <span data-cms-block="step2.link">{watchLink}</span><IconExternal size={14} />
                                                </TextLink>
                                              </p>
                                            )}
                                          </figcaption>
                                        </figure>
                                      </>
                                    )}
                                  </div>
                                </li>
                              ))}
                            </Settle>
                          )}
                        </SheetRow>
                      )}

                      <CmsSlot page="case-study" k="slot.after-steps" />
                    </>
                  ),
                },
                {
                  id: "To be published",
                  node: (
                    <>
                      {/* ═══ WHAT WILL BE PUBLISHED HERE. Two groups of plain ruled
                          rows: for the study, and the one thing kept apart from it.
                          Every row is something owed, and says so in words. ═══ */}
                      {!hPub && (
                        <SheetRow id="pub-h" label={pubLabel} blockKey="pub.label">
                          <Settle className={pubGroup && outGroup ? "xl:grid xl:grid-cols-2 xl:gap-x-14" : ""}>
                            {pubGroup && (
                              <div>
                                {pubStudy && <p data-cms-block="pub.study" className="field-label">{pubStudy}</p>}
                                <Facts rows={forStudy} labelWidth={pubGroup && outGroup ? "9rem" : "12rem"} blockKey="pub.items" />
                              </div>
                            )}
                            {outGroup && (
                              <div className={pubGroup ? "mt-10 xl:mt-0" : ""}>
                                {outHeading && <p data-cms-block="out.heading" className="field-label">{outHeading}</p>}
                                <Facts rows={apart} labelWidth={pubGroup && outGroup ? "9rem" : "12rem"} blockKey="out.items" />
                              </div>
                            )}
                          </Settle>
                        </SheetRow>
                      )}

                      <CmsSlot page="case-study" k="slot.after-publication" />
                    </>
                  ),
                },
                {
                  id: "The questionnaire",
                  node: (
                    <>
                      {/* ═══ THE QUESTIONNAIRE. Its status, and the form only when the
                          study is open. ═══ */}
                      {!hQ && (
                        <SheetRow id="q-h" label={qLabel} blockKey="q.label">
                          <Settle>
                            {qBody && <p data-cms-block="q.body" className="t-body max-w-[60ch] text-ink">{qBody}</p>}
                            <Facts
                              className={`${qBody ? "mt-6 " : ""}max-w-[56rem]`}
                              rows={[{ label: fl_status, labelKey: "facts.status.label", value: qStatus, valueKey: "q.status" }]}
                            />
                          </Settle>
                          {/* MOUNTED ONLY WHEN STUDY_OPEN. questions.ts is a draft nobody
                              has approved (its first line says so), and an unapproved
                              research instrument on a public page of a company that sells
                              "research underpinning the model" is a liability to Paula and
                              to the company. The gate in Questionnaire.tsx, config.ts and
                              api/study-response.ts is untouched; the day the flag flips,
                              the form appears here with the chosen route and the status
                              rows above read "Open". The form's own "not opened" notice
                              stays for the window between the flag and the API. */}
                          {STUDY_OPEN && (
                            <div className="mt-10">
                              <Questionnaire route={route} />
                            </div>
                          )}
                        </SheetRow>
                      )}
                    </>
                  ),
                },
                {
                  id: "Your answers",
                  node: (
                    <>
                      {/* ═══ YOUR ANSWERS. Privacy wording, reproduced as it was, on
                          paper. ═══ */}
                      {!hData && (
                        <SheetRow id="data-h" label={dataHeading} blockKey="data.heading">
                          <Beside art="hedgehog" wideOnly spot="spot.answers">
                          <Settle>
                            {dataLead && <p data-cms-block="data.lead" className="t-body max-w-[60ch] text-ink">{dataLead}</p>}
                            {answers.length > 0 && (
                              <dl data-cms-block="data.items" className={`${dataLead ? "mt-8 " : ""}max-w-[56rem] border-t-[1.5px] border-rule`}>
                                {answers.map((r, i) => (
                                  <div key={i} className="grid grid-cols-1 gap-x-8 gap-y-1 border-b-[1.5px] border-rule py-5 sm:grid-cols-[12rem_minmax(0,1fr)]">
                                    <dt className="text-[17px] font-semibold text-ink">{r.k}</dt>
                                    <dd className="t-body max-w-[48ch] text-body">{r.v}</dd>
                                  </div>
                                ))}
                              </dl>
                            )}
                            {privacyLink && (
                              <p className="mt-6">
                                <TextLink to="/privacy">
                                  <span data-cms-block="data.privacy">{privacyLink}</span><IconArrow size={15} />
                                </TextLink>
                              </p>
                            )}
                          </Settle>
                          </Beside>
                        </SheetRow>
                      )}

                      <CmsSlot page="case-study" k="slot.after-answers" />
                    </>
                  ),
                },
                {
                  id: "Closing", pinned: true,
                  node: (
                    <>
                      {/* ═══ THE CLOSE. One line and one link, then the footer. ═══ */}
                      {!hClose && (closeLine || closeLink) && (
                        <Settle className="hairline pt-10 text-center sm:pt-12 lg:pt-14 [&_p]:mx-auto">
                          <ArtSpot page="case-study" k="spot.closing" art="pug-flower" reveal tone="var(--color-muted)" opacity={0.5} className="mb-6 w-40 sm:w-48" />
                          <ClosingLine link={{ to: "/ethical-ai", label: <span data-cms-block="close.link">{closeLink}</span> }}>
                            <span data-cms-block="close.line">{closeLine}</span>
                          </ClosingLine>
                        </Settle>
                      )}
                    </>
                  ),
                },
              ]}
            />
          </article>
        </Container>
      </Section>
    </>
  );
}
