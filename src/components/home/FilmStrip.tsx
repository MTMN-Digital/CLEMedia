import { useState, useRef, useEffect, useCallback } from "react";
import { type Episode, EpisodeSlate } from "@/components/home/EpisodeSlate";
import { useBlock } from "@/lib/content";
import { COPY } from "@/components/home/copy";

/* ============================================================================
   The filmstrip.

   The page was a vertical stack of identically shaped sections, so the series
   now runs sideways. A filmstrip is not a decoration borrowed from somewhere
   else: perforated stock IS the trade, so the chrome states what the studio
   does before a word is read.

   Interaction, in order of how most people will use it:
     trackpad / touch  native horizontal scroll, nothing intercepted
     drag              pointer drag, with a click guard so a drag never
                       triggers the link underneath
     buttons           one slate per press
     keyboard          the slates are links, so Tab moves through them and the
                       browser scrolls the rail to follow focus

   Deliberately NOT hijacked: the vertical wheel. Lenis owns vertical scroll,
   and a rail that steals the wheel traps the reader inside it on the way down
   the page. Shift and wheel still scrolls horizontally, because that is the
   platform's own gesture.
   ========================================================================== */

export function FilmStrip({ episodes }: { episodes: Episode[] }) {
  const hint = useBlock("home", "filmstrip.hint", COPY["filmstrip.hint"]);
  const countWord = useBlock("home", "filmstrip.count_word", COPY["filmstrip.count_word"]);
  const edgeLong = useBlock("home", "filmstrip.edge_long", COPY["filmstrip.edge_long"]);
  const edgeShort = useBlock("home", "filmstrip.edge_short", COPY["filmstrip.edge_short"]);
  const rail = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  /* The run-in. Armed from script only, so with no JS the slates are simply
     in place, and disarmed again the moment it has played: the class carries
     a transform, and a transform left on the slates would fight the drag. */
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof IntersectionObserver === "undefined") return;
    el.classList.add("is-armed");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.classList.add("is-in");
        io.disconnect();
        /* Longest delay plus the longest transition, then the classes come
           off and the rail is an ordinary scroller again. */
        const last = (el.children.length - 1) * 90 + 900;
        window.setTimeout(() => el.classList.remove("is-armed", "is-in"), last + 60);
      },
      { threshold: 0.2, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const readEdges = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    setAtStart(el.scrollLeft < 8);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    readEdges();
    const el = rail.current;
    if (!el) return;
    el.addEventListener("scroll", readEdges, { passive: true });
    window.addEventListener("resize", readEdges);
    return () => {
      el.removeEventListener("scroll", readEdges);
      window.removeEventListener("resize", readEdges);
    };
  }, [readEdges]);

  const step = (dir: -1 | 1) => {
    const el = rail.current;
    if (!el) return;
    const card = el.querySelector("li");
    const by = card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    /* `behavior: "smooth"` is animated motion and is one of the things a
       reduced-motion preference is asking not to see. The jump still happens,
       it just happens at once. */
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: by * dir, behavior: still ? "auto" : "smooth" });
  };

  /* Drag to scroll. `moved` is the click guard: without it, releasing a drag
     over a slate opens the episode. */
  const drag = useRef({ down: false, startX: 0, startLeft: 0, moved: 0 });
  const onPointerDown = (e: React.PointerEvent) => {
    const el = rail.current;
    if (!el || e.pointerType === "touch") return;
    drag.current = { down: true, startX: e.clientX, startLeft: el.scrollLeft, moved: 0 };
    el.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const el = rail.current;
    if (!el || !drag.current.down) return;
    const dx = e.clientX - drag.current.startX;
    drag.current.moved = Math.max(drag.current.moved, Math.abs(dx));
    el.scrollLeft = drag.current.startLeft - dx;
  };
  const endDrag = (e: React.PointerEvent) => {
    const el = rail.current;
    if (el?.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    drag.current.down = false;
  };
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved > 6) {
      e.preventDefault();
      e.stopPropagation();
    }
    drag.current.moved = 0;
  };

  return (
    /* --gutter lives on the root, not on the band: the count and the arrows sit
       above the stock and need the same inset as the slates inside it. */
    <div className="filmstrip-root relative">
      {/* Controls sit with the count, not floating over the art. The right
          gutter is theirs alone: the strip below bleeds off the page edge, and
          a button hard against that edge reads as clipped. */}
      <div className="filmstrip-head mb-6 flex items-center gap-4">
        {/* Nothing in this header names a colour any more. `text-deep` was a
            deprecated alias for muted and measured 1.10:1 once the band went
            onto the bench; the rule and the buttons were drawn in a hairline
            mixed for paper and vanished on it. All three now take the surface's
            own colour, so the strip works on either ground. */}
        {countWord && (
          <p className="font-mono text-[14px] uppercase tracking-[0.18em]" data-cms-block="filmstrip.count_word">
            {episodes.length} {countWord}
          </p>
        )}
        <span className="h-px flex-1 bg-current opacity-65" aria-hidden="true" />
        <div className="flex gap-2">
          {([-1, 1] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => step(d)}
              disabled={d === -1 ? atStart : atEnd}
              aria-label={d === -1 ? "Previous episodes" : "Next episodes"}
              /* 44px on a touch screen, 40 with a pointer. The rail is the
                 one thing on the home page a thumb has to work, and these
                 two are what it works it with. */
              className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-current/55 transition-opacity disabled:opacity-30 sm:h-10 sm:w-10"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
                <path
                  d={d === -1 ? "M10 3L5 8l5 5" : "M6 3l5 5-5 5"}
                  fill="none" stroke="currentColor" strokeWidth="2.1"
                  strokeLinecap="round" strokeLinejoin="round"
                />
              </svg>
            </button>
          ))}
        </div>
      </div>

      <div className="filmstrip-band relative overflow-hidden">
        {/* Top margin of the stock: sprocket holes, then the edge print and the
            frame ticks that make it read as a length of film rather than a dark
            rectangle with holes punched in it. */}
        <span className="sprockets sprockets-top" aria-hidden="true" />
        <div className="filmstrip-head flex items-center gap-5 pb-1 pt-2" aria-hidden="true">
          {/* The full edge print is 56 characters at 0.34em tracking, which is
              wider than a phone. Hidden rather than wrapped: film margin print
              runs on one line or it is not film margin print. */}
          {edgeLong && (
            <span className="edge-print hidden min-w-0 truncate whitespace-nowrap font-mono uppercase sm:inline" data-cms-block="filmstrip.edge_long">
              {edgeLong}
            </span>
          )}
          {edgeShort && (
            <span className="edge-print min-w-0 truncate whitespace-nowrap font-mono uppercase sm:hidden" data-cms-block="filmstrip.edge_short">
              {edgeShort}
            </span>
          )}
          <span className="frame-ticks h-3 min-w-6 flex-1" />
          {/* Film margin print, so it reads as the stock's own numbering: the
              first frame on this reel over the number of frames. It was
              hardcoded "001 / 004" and silently said four after the reel went
              to six. */}
          <span className="edge-print shrink-0 whitespace-nowrap font-mono">
            {episodes[0]?.n ?? "001"} / {String(episodes.length).padStart(3, "0")}
          </span>
        </div>

        <ul
          ref={rail}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={onClickCapture}
          className="filmstrip-rail flex gap-6 overflow-x-auto overscroll-x-contain py-7"
        >
          {episodes.map((ep, i) => (
            <li
              key={ep.n}
              className="w-[78vw] shrink-0 sm:w-[54vw] lg:w-[30rem]"
              /* The tilt alternates so the rail is not a comb; --i staggers the
                 run-in so the film arrives slate by slate. */
              style={{ "--tilt": `${i % 2 ? 0.7 : -0.6}deg`, "--i": i } as React.CSSProperties}
            >
              <EpisodeSlate ep={ep} />
            </li>
          ))}
        </ul>

        <div className="filmstrip-head flex items-center gap-5 pb-2 pt-1" aria-hidden="true">
          <span className="frame-ticks h-3 min-w-6 flex-1" />
          {hint && (
            <span className="edge-print min-w-0 truncate whitespace-nowrap font-mono uppercase" data-cms-block="filmstrip.hint">{hint}</span>
          )}
        </div>
        <span className="sprockets sprockets-bottom" aria-hidden="true" />
      </div>
    </div>
  );
}
