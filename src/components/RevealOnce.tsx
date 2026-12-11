import { useEffect } from "react";

/* Marks drawings (.reveal-art) and blocks (.scroll-rise) as shown the first
   time they come into view, so their arrival plays once and they stay. One
   observer for the whole site; new elements (route changes, late content)
   are picked up as they appear. See the "Arrivals that play ONCE" CSS. */
const SELECTOR = ".reveal-art:not([data-shown]), .scroll-rise:not([data-shown])";

export function RevealOnce() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const waiting = new Map<Element, Element[]>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          for (const el of waiting.get(e.target) ?? []) el.setAttribute("data-shown", "");
          waiting.delete(e.target);
          io.unobserve(e.target);
        }
      },
      /* Any part past the bottom 15% of the window counts: a ratio would never
         be reached by a host taller than the window. */
      { rootMargin: "0px 0px -15% 0px", threshold: 0 },
    );
    /* A drawing waiting to arrive is clipped to nothing, and Chrome never
       reports a fully clipped element as in view, so each one is watched
       through the nearest ancestor that has a box of its own. */
    const scan = () =>
      document.querySelectorAll(SELECTOR).forEach((el) => {
        let host: Element = el;
        if (el.classList.contains("reveal-art")) {
          host = el.parentElement ?? el;
          while (host.parentElement && getComputedStyle(host).display === "contents") host = host.parentElement;
        }
        const list = waiting.get(host) ?? [];
        if (list.includes(el)) return;
        list.push(el);
        waiting.set(host, list);
        io.observe(host);
      });
    scan();
    let t = 0;
    const mo = new MutationObserver(() => {
      window.clearTimeout(t);
      t = window.setTimeout(scan, 120);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      window.clearTimeout(t);
    };
  }, []);
  return null;
}
