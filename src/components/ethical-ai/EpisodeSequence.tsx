import { useId, type ReactNode, type CSSProperties } from "react";
import { useBlock } from "@/lib/content";
import { COPY } from "./copy";
import type { Kind } from "./stations";
import { lineGeometry, X1, X0, TRACK_Y, VB_W, VB_H } from "./geometry";
import "./pline.css";
import "./eps.css";

/* ============================================================================
   "An episode in five steps": clause 2 of the Responsible AI position, read as
   a sequence.

   From 1024px Figure 1 holds still at the top of the screen while the reader
   scrolls the steps under it. Each step, as it crosses the reading line,
   inks its run of the track, lights its station and brings its number up
   under the drawing; the return (the episode going back until everyone is
   happy) is a beat of its own and draws the dashed loop. When the last step
   has been read the figure lets go and the page carries on.

   HOW IT MOVES. CSS scroll-driven animation and nothing else: every step is a
   named view timeline (`--eps-<i>`, insets put the reading line about 60%
   down the screen) and every mark that belongs to a step runs on that step's
   timeline, through `timeline-scope` on this wrapper. No script runs while
   scrolling and nothing reads layout. The animations only paint the SVG
   (stroke offsets, opacity) and the step numbers' colour.

   AT REST IS THE TRUTH. The SVG and the rail are authored finished; the
   hidden states only exist inside keyframes, which only exist under
   `@supports (animation-timeline: view())` and no-preference for motion. So
   reduced motion, Firefox, a crawler and the contrast capture all get the
   whole line drawn and every step on the page.

   UNDER 1024px nothing pins. The steps stack with a rail down their left
   edge, one node per step in Figure 1's three marks, and each step draws its
   run of the rail as it is read. The whole Figure 1 sits above them, drawn
   once (ProductionFlat), as it did before.

   THE WORDS ARE THE EDITOR'S. Steps come from the `phases.items` list in the
   order saved; step i lights STATIONS[i] (the drawing's fixed shape). A list
   with fewer items leaves the rest of the drawing inked and still; more items
   add steps that light nothing. A hidden list leaves only the return, a
   hidden Figure 1 leaves the steps and their rail.
   ========================================================================== */

export interface EpisodeStep {
  n: string;
  kind: Kind;
  title: string;
  /** "(phase 01)" after the title, or "". */
  suffix: string;
  who: string;
  body: string;
}

const tl = (i: number) => `--eps-${i}`;
const v = (vars: Record<string, string | number>) => vars as CSSProperties;

export function EpisodeSequence({
  steps,
  returnStep,
  figure,
  notes,
  className = "",
}: {
  steps: EpisodeStep[];
  /** Sub-clause 2.6: the episode going back. Its own beat, drawn last. */
  returnStep: { bodyKey: string; n: string; title: string; body: string; titleKey: string } | null;
  /** False when the editor hid "Figure 1": no drawing, the steps keep their rail. */
  figure: boolean;
  /** Figure 1's caption and key, set under the drawing from 1024px. */
  notes?: ReactNode;
  className?: string;
}) {
  const returnLabel = useBlock("ethical-ai", "figure.return", COPY["figure.return"]);
  const maskId = `eps-loop-${useId().replace(/:/g, "")}`;
  const g = lineGeometry();
  const total = steps.length + (returnStep ? 1 : 0);
  if (!total) return null;

  const names = Array.from({ length: total }, (_, i) => tl(i));
  const returnIndex = returnStep ? steps.length : -1;
  /* A mark only gets a timeline when the step that owns it is on the page;
     otherwise it stays as authored, inked. */
  const own = (i: number) => (i >= 0 && i < total ? { className: "eps-live", style: v({ "--tl": tl(i) }) } : { className: "", style: undefined });
  const live = figure && total > 1;

  return (
    <div
      className={`eps ${live ? "eps--live" : ""} ${figure ? "" : "eps--nofig"} ${className}`}
      style={{ timelineScope: names.join(", ") } as CSSProperties}
    >
      {figure && (
        <div className="eps__stage">
          <div className="eps__fig">
            <svg
              className="ink eps__art"
              viewBox={`0 0 ${VB_W} ${VB_H}`}
              role="img"
              aria-label="Figure 1. The five phases of an episode in a line, with the two production tools sitting below the line at the one point they are used, and a dashed return path from the final sign-off back along the top and down into the animation. It is drawn a step at a time as the steps below are read."
            >
              <defs>
                <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={VB_W} height={VB_H}>
                  <path
                    d={g.returnPath}
                    pathLength="1"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="10"
                    {...own(returnIndex)}
                    className={`eps-seg eps-seg--loop ${own(returnIndex).className}`}
                  />
                </mask>
              </defs>

              {/* THE PENCIL. The whole line, faint, under everything: the
                  shape of the argument is there from the first look and the
                  steps ink it. At rest the ink covers it exactly. */}
              <g className="eps__ghost" aria-hidden="true">
                <path d={`M${X0} ${TRACK_Y} H ${X1}`} className="ink-line" />
                {g.stations.map((s, i) =>
                  s.kind === "tool" ? (
                    <g key={i}>
                      <path d={`M${s.x} ${TRACK_Y} V ${TRACK_Y + 24}`} className="ink-line ink-thin" />
                      <rect x={s.x - 27} y={TRACK_Y + 24} width="54" height="23" rx="3" className="ink-line" />
                    </g>
                  ) : (
                    <circle key={i} cx={s.x} cy={TRACK_Y} r={s.kind === "gate" ? 6 : 4} className="ink-line" />
                  ),
                )}
                <path d={g.returnPath} strokeDasharray="11 10" className="ink-line" />
              </g>

              {/* The light under the station being read. Tone, never the
                  accent; only shown while its step is on the reading line. */}
              {g.stations.map((s, i) =>
                s.kind === "tool" ? (
                  <rect key={`h${i}`} x={s.x - 34} y={TRACK_Y + 18} width="68" height="35" rx="7" {...own(i)} className={`ink-wash eps-halo ${own(i).className}`} />
                ) : (
                  <circle key={`h${i}`} cx={s.x} cy={TRACK_Y} r="14" {...own(i)} className={`ink-wash eps-halo ${own(i).className}`} />
                ),
              )}

              {/* THE INK. Each run of the track belongs to the station it
                  arrives at. */}
              {g.stations.map((s, i) =>
                i === 0 ? null : (
                  <path
                    key={`s${i}`}
                    pathLength="1"
                    d={`M${g.stations[i - 1].x} ${TRACK_Y} H ${s.x}`}
                    {...own(i)}
                    className={`ink-line eps-seg ${own(i).className}`}
                  />
                ),
              )}
              {g.stations.map((s, i) => {
                const o = own(i);
                if (s.kind === "tool") {
                  return (
                    <g key={`n${i}`} {...o} className={`eps-node ${o.className}`}>
                      <path d={`M${s.x} ${TRACK_Y} V ${TRACK_Y + 24}`} className="ink-line ink-thin" />
                      <rect x={s.x - 27} y={TRACK_Y + 24} width="54" height="23" rx="3" className="ink-fill" />
                      <rect x={s.x - 27} y={TRACK_Y + 24} width="54" height="23" rx="3" className="ink-wash" />
                      <rect x={s.x - 27} y={TRACK_Y + 24} width="54" height="23" rx="3" className="ink-line ink-edge" />
                      <path d={`M${s.x - 19} ${TRACK_Y + 35.5} h 4 l 2.5 -5.5 3 10 3 -8 2 3.5 h 4.5`} className="ink-line ink-thin" />
                    </g>
                  );
                }
                const isGate = s.kind === "gate";
                return (
                  <g key={`n${i}`} {...o} className={`eps-node ${o.className}`}>
                    <circle cx={s.x} cy={TRACK_Y} r={isGate ? 6 : 4} className="ink-fill" />
                    <circle cx={s.x} cy={TRACK_Y} r={isGate ? 6 : 4} className={`ink-line ink-edge ${isGate ? "ink-accent" : ""}`} />
                    {isGate && <circle cx={s.x} cy={TRACK_Y} r="2.25" className="ink-accent-fill" />}
                  </g>
                );
              })}

              {/* The return, its own beat: the dashed run is revealed by the
                  mask drawing along it, then the two heads land. */}
              <path
                d={g.returnPath}
                strokeDasharray="11 10"
                mask={`url(#${maskId})`}
                className="ink-line ink-edge ink-accent"
              />
              <path d={g.railChevron} {...own(returnIndex)} className={`ink-line ink-edge ink-accent eps-late ${own(returnIndex).className}`} />
              <path d={g.returnHead} {...own(returnIndex)} className={`ink-line ink-edge ink-accent eps-late eps-late--end ${own(returnIndex).className}`} />
            </svg>

            {/* Each step's number under its station, lifted from the step. */}
            {g.stations.map((s, i) => {
              const step = steps[i];
              if (!step?.n) return null;
              const o = own(i);
              return (
                <span
                  key={`l${i}`}
                  aria-hidden="true"
                  {...o}
                  className={`eps__num ${s.kind === "tool" ? "eps__num--tool" : ""} ${s.kind === "gate" ? "eps__num--gate" : ""} ${o.className}`}
                  style={{ ...o.style, left: `${(s.x / VB_W) * 100}%` }}
                >
                  {step.n}
                </span>
              );
            })}

            {returnLabel && (
              <p
                data-cms-block="figure.return"
                {...own(returnIndex)}
                className={`ink-label pline__return eps-late eps-late--label ${own(returnIndex).className}`}
              >
                {returnLabel}
              </p>
            )}
          </div>
        </div>
      )}

      {figure && notes && <div className="eps__notes">{notes}</div>}

      <ol className="eps__steps">
        {steps.map((s, i) => (
          <li
            key={i}
            data-cms-block="phases.items"
            className={`eps__step eps__step--${s.kind} scroll-rise`}
            style={v({ "--tl": tl(i) })}
          >
            <span className="eps__rail" aria-hidden="true">
              <span className="eps__node" />
              <span className="eps__wire" />
            </span>
            {s.title && (
              <h3 className="eps__title font-sans text-[1.25rem] font-bold leading-snug text-ink">
                {s.n && <span className="eps__n tnum mr-2.5 font-mono text-[14px] font-normal">{s.n}</span>}
                {s.title}
                {s.suffix}
              </h3>
            )}
            {s.who && <p className="eps__who">{s.who}</p>}
            {s.body && <p className="eps__body t-body text-body">{s.body}</p>}
          </li>
        ))}

        {returnStep && (
          <li className="eps__step eps__step--return scroll-rise" style={v({ "--tl": tl(returnIndex) })}>
            <span className="eps__rail" aria-hidden="true">
              <svg className="eps__back" viewBox="0 0 20 20">
                <path d="M15 17 V 7 Q 15 3 11 3 H 6" fill="none" strokeDasharray="3.2 2.6" />
                <path d="M8.5 0.5 L 5 3 L 8.5 5.5" fill="none" />
              </svg>
            </span>
            {returnStep.title && (
              <h3 className="eps__title font-sans text-[1.25rem] font-bold leading-snug text-ink">
                {returnStep.n && <span className="eps__n tnum mr-2.5 font-mono text-[14px] font-normal">{returnStep.n}</span>}
                <span data-cms-block={returnStep.titleKey}>{returnStep.title}</span>
              </h3>
            )}
            {returnStep.body && (
              <p data-cms-block={returnStep.bodyKey} className="eps__body t-body text-body">
                {returnStep.body}
              </p>
            )}
          </li>
        )}
      </ol>
    </div>
  );
}
