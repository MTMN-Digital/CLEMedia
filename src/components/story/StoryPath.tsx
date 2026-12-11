import { useRef, type ReactNode, useEffect, useState, useId } from "react";
import { type Layout, type Drawn, draw, type Box } from "./pathGeometry";
import "./path.css";

/* ============================================================================
   Path through the page: the set piece on /story.

   One pencil line in the ink colour runs down the right margin of Conor's
   letter as it is read. It hugs and loops round each picture on its side,
   loops beside the one on the far side (the garden: the text sits between,
   and the line never crosses the words), goes round the small drawings in its
   way, and ends as a flourish along the ground under the pugs and beneath his
   name. On a phone only the flourish draws.

   HOW IT DRAWS. The line is worked out from where things really are: the
   letter's text blocks (data-path="col"), its pictures (data-path="pic"), the
   drawings beside them, the signature row (data-path="sign"). Measured on
   mount, on resize (ResizeObserver) and as pictures and fonts load; never on
   scroll. The drawing itself is CSS: a stroke-dashoffset animation on the
   overlay's view timeline, with keyframes written from the measurement so the
   pencil keeps level with the reader's eye. No script runs while scrolling.
   Without scroll timelines, or with reduced motion, the whole line shows,
   still.

   WHAT AN EDITOR CAN DO TO IT. A hidden picture or drawing is simply not
   there to go round. Longer or shorter text moves everything and the line
   follows on the next measure. When a section that is not the letter sits
   between its two halves (a reordered section, an editor-built one) the pencil
   lifts with a small loop and starts again below it, so it never runs beside
   anything but the letter.
   ========================================================================== */

/** Where `el` sits inside `host`, from layout offsets: transforms (an entrance
 *  still settling, a picture's tilt) never move the line. */
function boxOf(el: Element, host: HTMLElement): Box | null {
  if (!(el instanceof HTMLElement)) return null;
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  if (!w || !h) return null;
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== host) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  if (n !== host) return null;
  return { l: x, t: y, r: x + w, b: y + h };
}

function measure(host: HTMLElement): Layout {
  const all = (sel: string) => Array.from(host.querySelectorAll(sel));
  const boxes = (sel: string) => all(sel).map((el) => boxOf(el, host)).filter((b): b is Box => b !== null);
  const one = (sel: string) => {
    const el = host.querySelector(sel);
    return el ? boxOf(el, host) : null;
  };

  /* Small drawings that belong to the letter (not the faint backdrop, and
     not the pugs, which the ending handles). The outermost box only: a
     picture spot holds a drawing inside it. */
  const arts = all(".path-part .line-art, .path-part .art-spot")
    .filter((el) => !el.closest(".art-backdrop") && !el.parentElement?.closest(".art-spot") && !el.matches('[data-cms-block="spot.signature"]'))
    .map((el) => boxOf(el, host))
    .filter((b): b is Box => b !== null);

  /* Anything between the two halves of the letter that is not the letter. */
  const lifts: Layout["lifts"] = [];
  const kids = Array.from(host.children).filter((el) => !el.classList.contains("story-path"));
  let seenPart = false;
  let pending = null as Box | null;
  for (const el of kids) {
    const b = boxOf(el, host);
    if (el.classList.contains("path-part")) {
      if (seenPart && pending && b) lifts.push({ from: pending.t, to: pending.b });
      seenPart = true;
      pending = null;
    } else if (seenPart && b) {
      pending = pending ? { ...pending, b: b.b } : b;
    }
  }

  return {
    width: host.clientWidth,
    cols: boxes('[data-path="col"]'),
    pics: boxes('[data-path="pic"]'),
    arts,
    sign: one('[data-path="sign"]'),
    name: one('[data-cms-block="sign.name"]'),
    pugs: one('[data-cms-block="spot.signature"]'),
    lifts,
    short: host.clientWidth < 768,
  };
}

export function StoryPath({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const name = `story-path-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [drawn, setDrawn] = useState<Drawn & { h: number; w: number }>({ runs: [], w: 0, h: 0 });

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let frame = 0;
    let last = "";
    const run = () => {
      frame = 0;
      const layout = measure(el);
      const de = document.documentElement;
      const view = {
        vh: de.clientHeight,
        top: el.getBoundingClientRect().top + window.scrollY,
        height: el.offsetHeight,
        maxScroll: de.scrollHeight - de.clientHeight,
      };
      /* Same layout, same line: skip the re-render. */
      const key = JSON.stringify([layout, view]);
      if (key === last) return;
      last = key;
      setDrawn({ ...draw(layout, view, name), w: layout.width, h: view.height });
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(run);
    };
    soon();

    const ro = new ResizeObserver(soon);
    ro.observe(el);
    ro.observe(document.documentElement);
    /* The letter's own blocks, so a reflow inside that keeps the page the
       same height still moves the line. Re-collected as the content changes. */
    const watch = () => {
      for (const t of el.querySelectorAll('[data-path], .path-part')) ro.observe(t);
    };
    watch();
    const mo = new MutationObserver(() => {
      watch();
      soon();
    });
    mo.observe(el, { childList: true, subtree: true });
    /* Pictures arriving (load does not bubble: capture it). */
    el.addEventListener("load", soon, true);
    window.addEventListener("resize", soon);
    document.fonts?.ready.then(soon).catch(() => {});
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      mo.disconnect();
      el.removeEventListener("load", soon, true);
      window.removeEventListener("resize", soon);
    };
  }, [name]);

  return (
    <div ref={host} className="relative">
      <div className="story-path" aria-hidden="true">
        {drawn.runs.length > 0 && (
          <svg width={drawn.w} height={drawn.h} viewBox={`0 0 ${drawn.w} ${drawn.h}`} focusable="false">
            <style>{drawn.runs.map((r) => r.keyframes).join("")}</style>
            {drawn.runs.map((r, k) => (
              <g key={k} style={{ animationName: `${name}-${k}` }} className="story-path__run">
                <path className="story-path__ghost" d={r.ghost} pathLength={1000} />
                <path className="story-path__line" d={r.main} pathLength={1000} />
              </g>
            ))}
          </svg>
        )}
      </div>
      {children}
    </div>
  );
}
