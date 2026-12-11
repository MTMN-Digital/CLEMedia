import { useEffect } from "react";

/* Marks drawings (.reveal-art) and blocks (.scroll-rise) as shown the first
   time they come into view, so their arrival plays once and they stay. One
   observer for the whole site; new elements (route changes, late content)
   are picked up as they appear. See the "Arrivals that play ONCE" CSS. */
const SELECTOR = ".reveal-art:not([data-shown]), .scroll-rise:not([data-shown])";

export function RevealOnce() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).setAttribute("data-shown", "");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.15 },
    );
    const scan = () => document.querySelectorAll(SELECTOR).forEach((el) => io.observe(el));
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
